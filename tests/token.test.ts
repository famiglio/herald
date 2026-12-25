/**
 * @file Tests of the token step, with a fake GitHub API that records each call.
 */

import { describe, expect, it } from 'vitest';

import { IdentityError } from '../src/identity/identity-error.ts';
import { type WorkflowIdentity } from '../src/identity/workflow-identity.ts';
import {
  createRepositoryToken,
  TOKEN_PERMISSIONS,
} from '../src/token/create-repository-token.ts';
import { GitHubError } from '../src/token/github-error.ts';
import { NotInstalledError } from '../src/token/not-installed-error.ts';
import { type TokenOptions } from '../src/token/token-options.ts';

const API = 'https://api.github.test';
const APP_JWT = 'app-jwt';
const READ_TOKEN = 'read-token';
const WRITE_TOKEN = 'write-token';
const EXPIRES_AT = '2026-12-22T11:00:00Z';

/**
The run of a release job on the default branch.
*/
const IDENTITY: WorkflowIdentity = {
  repositoryId: '222',
  repository: 'famiglio/rites',
  repositoryOwnerId: '111',
  ref: 'refs/heads/main',
  runId: '333',
};

/**
A call that the fake GitHub received.
*/
interface RecordedCall {
  /**
  The HTTP method and the path, such as `GET /repos/famiglio/rites`.
  */
  readonly route: string;
  /**
  The bearer token of the call.
  */
  readonly bearer: string;
  /**
  The parsed JSON body, if any.
  */
  readonly body: unknown;
  /**
  Whether the call had a time limit.
  */
  readonly hasSignal: boolean;
}

/**
An answer of the fake GitHub: a status and a JSON body, or an error to throw.
*/
type FakeAnswer = Error | { status: number; body?: unknown; raw?: string };

/**
The answers of a GitHub where the app is installed, and `main` is the default branch.
*/
const HAPPY_ROUTES: Readonly<Record<string, FakeAnswer>> = {
  'GET /repos/famiglio/rites/installation': { status: 200, body: { id: 44 } },
  'GET /repos/famiglio/rites': {
    status: 200,
    body: { default_branch: 'main' },
  },
  'DELETE /installation/token': { status: 204 },
};

/**
 * Reads the bearer token of a call.
 * @param init - The options of the call.
 * @returns The token after `Bearer `.
 */
function bearerOf(init: RequestInit | undefined): string {
  const headers = new Headers(init?.headers);
  return headers.get('authorization')?.replace('Bearer ', '') ?? '';
}

/**
 * Answers a call to create an installation token: a read token for the
 * metadata, and a write token otherwise.
 * @param body - What the token step sent, as JSON.
 * @returns A 201 answer with a fake token.
 */
function tokenAnswer(body: unknown): FakeAnswer {
  const permissions = (body as { permissions?: Record<string, string> })
    .permissions; // The tests send only objects.
  const token = permissions?.['metadata'] === 'read' ? READ_TOKEN : WRITE_TOKEN;
  return { status: 201, body: { token, expires_at: EXPIRES_AT } };
}

/**
 * Creates a fake GitHub API.
 * @param changes - Answers that replace the ones of a happy GitHub.
 * @returns The options for the token step, and the list of the calls.
 */
function fakeGitHub(changes: Readonly<Record<string, FakeAnswer>> = {}): {
  options: TokenOptions;
  calls: RecordedCall[];
} {
  const calls: RecordedCall[] = [];
  const routes = { ...HAPPY_ROUTES, ...changes };

  const fakeFetch: typeof fetch = async (input, init) => {
    const url = new URL(input as string); // The token step sends strings.
    const route = `${init?.method ?? 'GET'} ${url.pathname}`;
    const body: unknown =
      typeof init?.body === 'string' ? JSON.parse(init.body) : undefined;
    calls.push({
      route,
      bearer: bearerOf(init),
      body,
      hasSignal: init?.signal instanceof AbortSignal,
    });

    const answer =
      routes[route] ??
      (route.endsWith('/access_tokens') ? tokenAnswer(body) : undefined);
    if (answer === undefined) {
      return new Response('{"message":"Not Found"}', { status: 404 });
    }
    if (answer instanceof Error) {
      throw answer;
    }
    return new Response(
      answer.raw ??
        (answer.body === undefined ? null : JSON.stringify(answer.body)),
      { status: answer.status },
    );
  };

  return {
    calls,
    options: {
      signAppJwt: async () => APP_JWT,
      fetch: fakeFetch,
      apiUrl: API,
      timeoutMs: 1000,
    },
  };
}

/**
 * Waits for a promise that must fail, and returns its error.
 * @param promise - The token step.
 * @returns What it threw.
 */
async function errorOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('The token step did not fail.');
}

describe('createRepositoryToken', () => {
  it('returns a write token for the repository of the run', async () => {
    const { options } = fakeGitHub();

    await expect(createRepositoryToken(IDENTITY, options)).resolves.toEqual({
      token: WRITE_TOKEN,
      expiresAt: EXPIRES_AT,
    });
  });

  it('asks every token for the one repository of the run', async () => {
    const { options, calls } = fakeGitHub();
    await createRepositoryToken(IDENTITY, options);

    const tokenCalls = calls.filter((call) =>
      call.route.endsWith('/access_tokens'),
    );
    expect(tokenCalls.map((call) => call.route)).toEqual([
      'POST /app/installations/44/access_tokens',
      'POST /app/installations/44/access_tokens',
    ]);
    for (const call of tokenCalls) {
      expect(call.body).toMatchObject({ repository_ids: [222] });
      expect(call.bearer).toBe(APP_JWT);
    }
  });

  it('gives the write token only contents and pull requests write', async () => {
    const { options, calls } = fakeGitHub();
    await createRepositoryToken(IDENTITY, options);

    const lastCall = calls.at(-1);
    expect(lastCall?.body).toEqual({
      repository_ids: [222],
      permissions: { contents: 'write', pull_requests: 'write' },
    });
    expect(TOKEN_PERMISSIONS).toEqual({
      contents: 'write',
      pull_requests: 'write',
    });
  });

  it('reads the default branch with a metadata token, and ends that token', async () => {
    const { options, calls } = fakeGitHub();
    await createRepositoryToken(IDENTITY, options);

    expect(calls.map((call) => `${call.route} as ${call.bearer}`)).toEqual([
      `GET /repos/famiglio/rites/installation as ${APP_JWT}`,
      `POST /app/installations/44/access_tokens as ${APP_JWT}`,
      `GET /repos/famiglio/rites as ${READ_TOKEN}`,
      `DELETE /installation/token as ${READ_TOKEN}`,
      `POST /app/installations/44/access_tokens as ${APP_JWT}`,
    ]);
    expect(calls[1]?.body).toEqual({
      repository_ids: [222],
      permissions: { metadata: 'read' },
    });
  });

  it('sets a time limit on each call to GitHub', async () => {
    const { options, calls } = fakeGitHub();
    await createRepositoryToken(IDENTITY, options);

    expect(calls.every((call) => call.hasSignal)).toBe(true);
  });

  it('refuses with 404 when the app is not installed', async () => {
    const { options } = fakeGitHub({
      'GET /repos/famiglio/rites/installation': { status: 404 },
    });

    await expect(createRepositoryToken(IDENTITY, options)).rejects.toThrow(
      NotInstalledError,
    );
  });

  it('refuses a run that is not on the default branch, and creates no write token', async () => {
    const { options, calls } = fakeGitHub({
      'GET /repos/famiglio/rites': {
        status: 200,
        body: { default_branch: 'trunk' },
      },
    });

    const error: unknown = await errorOf(
      createRepositoryToken(IDENTITY, options),
    );
    expect(error).toBeInstanceOf(IdentityError);
    expect(error).toMatchObject({ status: 403, reason: 'branch' });
    expect(
      calls.filter((call) => call.route.endsWith('/access_tokens')),
    ).toHaveLength(1);
    expect(calls.at(-1)?.route).toBe('DELETE /installation/token');
  });

  it('ends the metadata token when the repository cannot be read', async () => {
    const { options, calls } = fakeGitHub({
      'GET /repos/famiglio/rites': { status: 500 },
    });

    await expect(createRepositoryToken(IDENTITY, options)).rejects.toThrow(
      GitHubError,
    );
    expect(calls.at(-1)?.route).toBe('DELETE /installation/token');
  });

  it('still gives the token when GitHub cannot end the metadata token', async () => {
    const { options } = fakeGitHub({
      'DELETE /installation/token': new TypeError('network down'),
    });

    await expect(createRepositoryToken(IDENTITY, options)).resolves.toEqual({
      token: WRITE_TOKEN,
      expiresAt: EXPIRES_AT,
    });
  });

  it.each([
    'famiglio/..',
    'famiglio/.',
    'famiglio/rites/x',
    'a b/c',
    '',
    'famiglio',
  ])(
    'refuses the repository name %j without calling GitHub',
    async (repository) => {
      const { options, calls } = fakeGitHub();

      await expect(
        createRepositoryToken({ ...IDENTITY, repository }, options),
      ).rejects.toThrow(GitHubError);
      expect(calls).toHaveLength(0);
    },
  );

  it.each(['abc', '0', '-5', '1.5', '99999999999999999999'])(
    'refuses the repository ID %j without calling GitHub',
    async (repositoryId) => {
      const { options, calls } = fakeGitHub();

      await expect(
        createRepositoryToken({ ...IDENTITY, repositoryId }, options),
      ).rejects.toThrow(GitHubError);
      expect(calls).toHaveLength(0);
    },
  );

  it('fails with a GitHubError that keeps the cause when a call fails', async () => {
    const networkError = new TypeError('fetch failed');
    const { options } = fakeGitHub({
      'GET /repos/famiglio/rites/installation': networkError,
    });

    await expect(
      createRepositoryToken(IDENTITY, options),
    ).rejects.toMatchObject({ name: 'GitHubError', cause: networkError });
  });

  it('fails when GitHub cannot create the token', async () => {
    const { options } = fakeGitHub({
      'POST /app/installations/44/access_tokens': { status: 422 },
    });

    await expect(createRepositoryToken(IDENTITY, options)).rejects.toThrow(
      GitHubError,
    );
  });

  it.each([
    [
      'an installation without an ID',
      'GET /repos/famiglio/rites/installation',
      { status: 200, body: { id: '44' } },
    ],
    [
      'a repository without a default branch',
      'GET /repos/famiglio/rites',
      { status: 200, body: {} },
    ],
    [
      'an answer that is not JSON',
      'GET /repos/famiglio/rites',
      { status: 200, raw: '<html>oops</html>' },
    ],
    [
      'an empty answer',
      'GET /repos/famiglio/rites',
      { status: 200, body: undefined },
    ],
  ])('fails on %s', async (_name, route, answer) => {
    const { options } = fakeGitHub({ [route]: answer });

    await expect(createRepositoryToken(IDENTITY, options)).rejects.toThrow(
      GitHubError,
    );
  });

  it.each([
    ['without a token', { expires_at: EXPIRES_AT }],
    ['without an expiry', { token: WRITE_TOKEN }],
    [
      'with an expiry that is not a date',
      { token: WRITE_TOKEN, expires_at: 'soon' },
    ],
  ])('fails on a token answer %s', async (_name, body) => {
    const { options } = fakeGitHub({
      'POST /app/installations/44/access_tokens': { status: 201, body },
    });

    await expect(createRepositoryToken(IDENTITY, options)).rejects.toThrow(
      GitHubError,
    );
  });

  it('does not put a token or the app JWT in the message of an error', async () => {
    const { options } = fakeGitHub({
      'GET /repos/famiglio/rites': { status: 500 },
    });

    const error: unknown = await errorOf(
      createRepositoryToken(IDENTITY, options),
    );
    const message = error instanceof Error ? error.message : '';
    expect(message).not.toContain(APP_JWT);
    expect(message).not.toContain(READ_TOKEN);
  });
});
