/**
 * @file Tests of the endpoint, with real OIDC tokens signed by a test key, a
 * fake GitHub API, and the logs kept in memory.
 */

import { Writable } from 'node:stream';

import { describe, expect, it } from 'vitest';

import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from 'jose';

import { SigningError } from '../src/app-jwt/signing-error.ts';
import { createLogger } from '../src/create-logger.ts';
import {
  createTokenHandler,
  type HandlerOptions,
} from '../src/handler/create-token-handler.ts';
import { GITHUB_OIDC_ISSUER } from '../src/identity/github-oidc.ts';
import { createRateLimiter } from '../src/rate-limit/create-rate-limiter.ts';

const AUDIENCE = 'https://herald.example.com';
const NOW = new Date('2026-12-22T10:00:00Z');
const NOW_SECONDS = Math.floor(NOW.getTime() / 1000);
const WRITE_TOKEN = 'ghs_fake-write-token';
const TRACE_ID = '4bf92f3577b34da6a3ce929d0e0e4736';

const { privateKey, publicKey } = await generateKeyPair('RS256');
const keys = createLocalJWKSet({
  keys: [{ ...(await exportJWK(publicKey)), kid: 'k', alg: 'RS256' }],
});

/**
 * Signs an OIDC token of a release job, with some claims changed.
 * @param changes - The claims to change.
 * @returns A signed token.
 */
async function oidcToken(
  changes: Record<string, unknown> = {},
): Promise<string> {
  return new SignJWT({
    iss: GITHUB_OIDC_ISSUER,
    aud: AUDIENCE,
    nbf: NOW_SECONDS - 10,
    exp: NOW_SECONDS + 290,
    repository: 'famiglio/rites',
    repository_id: '222',
    repository_owner_id: '111',
    ref: 'refs/heads/main',
    event_name: 'push',
    environment: 'release',
    run_id: '333',
    ...changes,
  })
    .setProtectedHeader({ alg: 'RS256', kid: 'k' })
    .sign(privateKey);
}

/**
 * A fake GitHub API where the app is installed and `main` is the default branch.
 * @param input - The address of the call.
 * @param init - The options of the call.
 * @returns The answer.
 */
const fakeGitHub: typeof fetch = async (input, init) => {
  const route = `${init?.method ?? 'GET'} ${new URL(input as string).pathname}`; // The token step sends strings.
  if (route === 'POST /app/installations/44/access_tokens') {
    return Response.json(
      { token: WRITE_TOKEN, expires_at: '2026-12-22T11:00:00Z' },
      { status: 201 },
    );
  }
  if (route === 'DELETE /installation/token') {
    return new Response(null, { status: 204 });
  }
  const answers: Record<string, unknown> = {
    'GET /repos/famiglio/rites/installation': { id: 44 },
    'GET /repos/famiglio/rites': { default_branch: 'main' },
  };
  const answer = answers[route];
  return answer === undefined
    ? Response.json({ message: 'Not Found' }, { status: 404 })
    : Response.json(answer);
};

/**
 * Creates the endpoint with test options, and a list of its log lines.
 * @param changes - Options to change.
 * @returns The handler and its log lines.
 */
function setup(changes: Partial<HandlerOptions> = {}): {
  handle: (request: Request) => Promise<Response>;
  logs: () => Record<string, unknown>[];
  rawLogs: () => string;
} {
  let output = '';
  const destination = new Writable({
    write(chunk: Buffer, _encoding, callback) {
      output += chunk.toString();
      callback();
    },
  });
  const handle = createTokenHandler({
    identity: {
      audience: AUDIENCE,
      allowedOwnerIds: new Set(['111']),
      keys,
      now: NOW,
    },
    token: {
      signAppJwt: async () => 'fake-app-jwt',
      fetch: fakeGitHub,
      apiUrl: 'https://api.github.test',
    },
    rateLimiter: createRateLimiter(10),
    logger: createLogger(destination),
    createTraceId: () => TRACE_ID,
    ...changes,
  });
  return {
    handle,
    rawLogs: () => output,
    logs: () =>
      output
        .trim()
        .split('\n')
        .filter((line) => line !== '')
        .map((line) => JSON.parse(line) as Record<string, unknown>), // Each line is a JSON object.
  };
}

/**
 * Creates a POST request with a bearer token.
 * @param token - The bearer token.
 * @param headers - More headers.
 * @returns A POST request to /token.
 */
function tokenRequest(
  token: string,
  headers: Record<string, string> = {},
): Request {
  return new Request(`${AUDIENCE}/token`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, ...headers },
  });
}

describe('POST /token', () => {
  it('answers 200 with the token and its expiry, and no cache', async () => {
    const { handle } = setup();
    const response = await handle(tokenRequest(await oidcToken()));

    expect(response.status).toBe(200);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({
      token: WRITE_TOKEN,
      expires_at: '2026-12-22T11:00:00Z',
    });
  });

  it('logs one JSON line with the shared fields, the run and the result', async () => {
    const { handle, logs } = setup();
    await handle(tokenRequest(await oidcToken()));

    expect(logs()).toEqual([
      expect.objectContaining({
        level: 'info',
        message: 'token request done',
        service: 'herald',
        trace_id: TRACE_ID,
        repository_id: '222',
        run_id: '333',
        result: 'issued',
        time: expect.stringMatching(/Z$/u),
      }),
    ]);
  });

  it('never logs the OIDC token, the app JWT or the new token', async () => {
    const { handle, rawLogs } = setup();
    const token = await oidcToken();
    await handle(tokenRequest(token));
    await handle(tokenRequest(token, { Cookie: 'fake-cookie' }));

    expect(rawLogs()).not.toContain(token);
    expect(rawLogs()).not.toContain('fake-app-jwt');
    expect(rawLogs()).not.toContain(WRITE_TOKEN);
    expect(rawLogs()).not.toContain('fake-cookie');
  });

  it('hides a private field that a log could hold by mistake', () => {
    let output = '';
    const logger = createLogger(
      new Writable({
        write(chunk: Buffer, _encoding, callback) {
          output += chunk.toString();
          callback();
        },
      }),
    );
    logger.info(
      {
        token: 'fake-1',
        context: { authorization: 'fake-2', appJwt: 'fake-3' },
      },
      'test',
    );

    expect(output).not.toMatch(/fake-[123]/u);
    expect(output).toContain('[hidden]');
  });

  it('takes the trace ID of a valid traceparent header', async () => {
    const { handle } = setup();
    const response = await handle(
      tokenRequest('x', {
        traceparent: '00-0af7651916cd43dd8448eb211c80319c-b7ad6b7169203331-01',
      }),
    );

    expect(await response.json()).toMatchObject({
      trace_id: '0af7651916cd43dd8448eb211c80319c',
    });
  });

  it.each([
    '00-xyz-b7ad6b7169203331-01',
    `00-${'0'.repeat(32)}-b7ad6b7169203331-01`,
  ])('creates a trace ID when traceparent is %s', async (traceparent) => {
    const { handle } = setup();
    const response = await handle(tokenRequest('x', { traceparent }));

    expect(await response.json()).toMatchObject({ trace_id: TRACE_ID });
  });

  it('creates a random trace ID of 32 hexadecimal characters by default', async () => {
    const handle = createTokenHandler({
      identity: { audience: AUDIENCE, allowedOwnerIds: new Set(['111']), keys },
      token: { signAppJwt: async () => 'fake-app-jwt' },
      rateLimiter: createRateLimiter(10),
      logger: createLogger(
        new Writable({
          write: (_chunk, _encoding, callback) => {
            callback();
          },
        }),
      ),
    });
    const firstResponse = await handle(tokenRequest('x'));
    const secondResponse = await handle(tokenRequest('x'));
    const first: unknown = await firstResponse.json();
    const second: unknown = await secondResponse.json();

    expect(first).toMatchObject({
      trace_id: expect.stringMatching(/^[\da-f]{32}$/u),
    });
    expect(second).not.toMatchObject({
      trace_id: (first as { trace_id: string }).trace_id, // Checked just above.
    });
  });

  it('answers 405 to another method', async () => {
    const { handle } = setup();
    const response = await handle(new Request(`${AUDIENCE}/token`));

    expect(response.status).toBe(405);
    expect(response.headers.get('allow')).toBe('POST');
  });

  it.each([undefined, 'Basic abc', 'Bearer ', 'Bearer a b'])(
    'answers 401 when the Authorization header is %j',
    async (authorization) => {
      const { handle } = setup();
      const response = await handle(
        new Request(`${AUDIENCE}/token`, {
          method: 'POST',
          headers:
            authorization === undefined ? {} : { Authorization: authorization },
        }),
      );

      expect(response.status).toBe(401);
      expect(await response.json()).toMatchObject({ reason: 'no-token' });
    },
  );

  it('answers a refused identity with its status, as Problem Details', async () => {
    const { handle, logs } = setup();
    const response = await handle(
      tokenRequest(await oidcToken({ event_name: 'pull_request' })),
    );

    expect(response.status).toBe(403);
    expect(response.headers.get('content-type')).toBe(
      'application/problem+json',
    );
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({
      type: 'about:blank',
      title: 'Not allowed',
      status: 403,
      detail:
        'Herald gives tokens only to runs of push, schedule and workflow_dispatch.',
      reason: 'event',
      trace_id: TRACE_ID,
    });
    expect(logs()[0]).toMatchObject({ result: 'refused', reason: 'event' });
  });

  it('answers 401 to a token of another audience', async () => {
    const { handle } = setup();
    const response = await handle(
      tokenRequest(await oidcToken({ aud: 'https://github.com/famiglio' })),
    );

    expect(response.status).toBe(401);
    expect(await response.json()).toMatchObject({
      title: 'Not authenticated',
      reason: 'audience',
    });
  });

  it('answers 404 when the app is not installed', async () => {
    const { handle } = setup();
    const response = await handle(
      tokenRequest(await oidcToken({ repository: 'famiglio/other' })),
    );

    expect(response.status).toBe(404);
    expect(await response.json()).toMatchObject({
      title: 'App not installed',
      reason: 'not-installed',
    });
  });

  it('answers 429 with Retry-After when a repository asks too often', async () => {
    const { handle, logs } = setup({ rateLimiter: createRateLimiter(1) });
    const token = await oidcToken();
    await handle(tokenRequest(token));
    const response = await handle(tokenRequest(token));

    expect(response.status).toBe(429);
    expect(Number(response.headers.get('retry-after'))).toBeGreaterThan(0);
    expect(logs()[1]).toMatchObject({
      level: 'warn',
      repository_id: '222',
      reason: 'rate-limit',
    });
  });

  it('counts the runs of one repository together', async () => {
    const { handle } = setup({ rateLimiter: createRateLimiter(1) });
    await handle(tokenRequest(await oidcToken({ run_id: '1' })));
    const response = await handle(
      tokenRequest(await oidcToken({ run_id: '2' })),
    );

    expect(response.status).toBe(429);
  });

  it('answers 502 when GitHub fails, and logs the error with its cause', async () => {
    const { handle, logs } = setup({
      token: {
        signAppJwt: async () => 'fake-app-jwt',
        fetch: async () => {
          throw new TypeError('network down');
        },
      },
    });
    const response = await handle(tokenRequest(await oidcToken()));

    expect(response.status).toBe(502);
    const [line] = logs();
    expect(line).toMatchObject({
      level: 'error',
      result: 'failed',
      reason: 'github',
      repository_id: '222',
    });
    expect(JSON.stringify(line?.['err'])).toContain('network down');
  });

  it('answers 502 when KMS does not sign, and logs the error with its cause', async () => {
    const { handle, logs } = setup({
      token: {
        signAppJwt: async () => {
          throw new SigningError('Vercel KMS did not sign the app JWT.', {
            cause: new Error('kms forbidden'),
          });
        },
      },
    });
    const response = await handle(tokenRequest(await oidcToken()));

    expect(response.status).toBe(502);
    expect(await response.json()).toMatchObject({ reason: 'signing' });
    const [line] = logs();
    expect(line).toMatchObject({
      level: 'error',
      result: 'failed',
      reason: 'signing',
      repository_id: '222',
    });
    expect(JSON.stringify(line?.['err'])).toContain('kms forbidden');
  });

  it('answers 500 without inside details when something else fails', async () => {
    const { handle, logs } = setup({
      token: {
        signAppJwt: async () => {
          throw new Error('KMS is down at /srv/kms.ts:12');
        },
      },
    });
    const response = await handle(tokenRequest(await oidcToken()));
    const text = await response.text();

    expect(response.status).toBe(500);
    expect(text).not.toContain('KMS');
    expect(text).toContain(TRACE_ID);
    expect(logs()[0]).toMatchObject({ level: 'error', reason: 'internal' });
  });
});
