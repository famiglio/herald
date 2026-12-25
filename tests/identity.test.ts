/**
 * @file Tests of the identity check: one valid token, and for each check a
 * token that fails only that check.
 */

import { describe, expect, it } from 'vitest';

import {
  createLocalJWKSet,
  exportJWK,
  generateKeyPair,
  type JWK,
  type JWTPayload,
  SignJWT,
} from 'jose';

import { checkDefaultBranch } from '../src/identity/check-default-branch.ts';
import { GITHUB_OIDC_ISSUER } from '../src/identity/github-oidc.ts';
import { IdentityError } from '../src/identity/identity-error.ts';
import { type IdentityOptions } from '../src/identity/identity-options.ts';
import {
  MAX_TOKEN_LENGTH,
  verifyIdentity,
} from '../src/identity/verify-identity.ts';
import { type WorkflowIdentity } from '../src/identity/workflow-identity.ts';

const AUDIENCE = 'https://herald.example.com';
const OWNER_ID = '111';
const NOW = new Date('2026-12-22T10:00:00Z');
const NOW_SECONDS = Math.floor(NOW.getTime() / 1000);

/**
The claims of a valid token of a release job on the default branch.
*/
const VALID_CLAIMS: JWTPayload = {
  iss: GITHUB_OIDC_ISSUER,
  aud: AUDIENCE,
  iat: NOW_SECONDS - 10,
  nbf: NOW_SECONDS - 10,
  exp: NOW_SECONDS + 290,
  sub: 'repo:famiglio/rites:environment:release',
  repository: 'famiglio/rites',
  repository_id: '222',
  repository_owner: 'famiglio',
  repository_owner_id: OWNER_ID,
  ref: 'refs/heads/main',
  event_name: 'push',
  environment: 'release',
  run_id: '333',
};

/**
A private key that signs test tokens, with the header that names it.
*/
interface TestKey {
  /**
  The private key, which signs the tokens.
  */
  readonly privateKey: CryptoKey;
  /**
  The `kid` header, which names the public key in the JWKS.
  */
  readonly kid: string;
  /**
  The `alg` header, the signature algorithm of the key.
  */
  readonly alg: string;
}

/**
 * Creates a key pair, and adds its public key to a JWKS.
 * @param alg - The signature algorithm, such as `RS256`.
 * @param kid - The name of the public key in the JWKS.
 * @param jwks - The JWKS that gets the public key. Leave it out for a key that GitHub does not know.
 * @returns The private key and its header.
 */
async function createKey(
  alg: string,
  kid: string,
  jwks?: JWK[],
): Promise<TestKey> {
  const { privateKey, publicKey } = await generateKeyPair(alg);
  jwks?.push({ ...(await exportJWK(publicKey)), kid, alg });
  return { privateKey, kid, alg };
}

const jwks: JWK[] = [];
const githubKey = await createKey('RS256', 'github', jwks);
const ecKey = await createKey('ES256', 'github-ec', jwks);
const otherKey = await createKey('RS256', 'github');

/**
The options of a service that allows one account, at the fixed time of the tests.
*/
const options: IdentityOptions = {
  audience: AUDIENCE,
  allowedOwnerIds: new Set([OWNER_ID]),
  keys: createLocalJWKSet({ keys: jwks }),
  now: NOW,
};

/**
 * Signs a token with the claims of a valid token, changed by `changes`.
 * @param changes - The claims to change. A claim set to `undefined` is left out.
 * @param key - The key that signs. The default is the key of GitHub.
 * @returns The signed token.
 */
async function sign(
  changes: Record<string, unknown> = {},
  key: TestKey = githubKey,
): Promise<string> {
  const claims = Object.fromEntries(
    Object.entries({ ...VALID_CLAIMS, ...changes }).filter(
      ([, value]) => value !== undefined,
    ),
  );
  return new SignJWT(claims)
    .setProtectedHeader({ alg: key.alg, kid: key.kid })
    .sign(key.privateKey);
}

/**
 * Keeps the status and the reason of an error of the identity check.
 * @param error - What the check threw.
 * @returns The status and the reason.
 */
function describeRefusal(
  error: unknown,
): Pick<IdentityError, 'status' | 'reason'> {
  if (!(error instanceof IdentityError)) {
    throw new Error('The check threw another error.', { cause: error });
  }
  return { status: error.status, reason: error.reason };
}

/**
 * Runs the identity check, and returns the status and the reason of its refusal.
 * @param token - The token to check.
 * @returns The status and the reason.
 */
async function refusal(
  token: string,
): Promise<Pick<IdentityError, 'status' | 'reason'>> {
  try {
    await verifyIdentity(token, options);
  } catch (error) {
    return describeRefusal(error);
  }
  throw new Error('The identity check accepted the token.');
}

describe('verifyIdentity', () => {
  it('accepts a release job of an allowed account, and returns its run', async () => {
    await expect(verifyIdentity(await sign(), options)).resolves.toEqual({
      repositoryId: '222',
      repository: 'famiglio/rites',
      repositoryOwnerId: OWNER_ID,
      ref: 'refs/heads/main',
      runId: '333',
    });
  });

  it.each(['push', 'schedule', 'workflow_dispatch'])(
    'accepts a run of %s',
    async (event) => {
      await expect(
        verifyIdentity(await sign({ event_name: event }), options),
      ).resolves.toMatchObject({ repositoryId: '222' });
    },
  );

  describe('signature', () => {
    it('refuses a token signed with a key that is not in the JWKS of GitHub', async () => {
      expect(await refusal(await sign({}, otherKey))).toEqual({
        status: 401,
        reason: 'signature',
      });
    });

    it('refuses a token signed with an algorithm that is not on the list', async () => {
      expect(await refusal(await sign({}, ecKey))).toEqual({
        status: 401,
        reason: 'signature',
      });
    });

    it('refuses a text that is not a token', async () => {
      expect(await refusal('not-a-token')).toEqual({
        status: 401,
        reason: 'signature',
      });
    });

    it('refuses an empty token', async () => {
      expect(await refusal('')).toEqual({ status: 401, reason: 'token-size' });
    });

    it('refuses a token that is too long', async () => {
      expect(await refusal('a'.repeat(MAX_TOKEN_LENGTH + 1))).toEqual({
        status: 401,
        reason: 'token-size',
      });
    });
  });

  describe('iss, exp and nbf', () => {
    it('refuses a token of another issuer', async () => {
      expect(await refusal(await sign({ iss: 'https://example.com' }))).toEqual(
        { status: 401, reason: 'issuer' },
      );
    });

    it('refuses a token that has expired', async () => {
      expect(await refusal(await sign({ exp: NOW_SECONDS - 1 }))).toEqual({
        status: 401,
        reason: 'expired',
      });
    });

    it('refuses a token that is not valid yet', async () => {
      expect(await refusal(await sign({ nbf: NOW_SECONDS + 60 }))).toEqual({
        status: 401,
        reason: 'not-yet-valid',
      });
    });

    it('refuses a token without an expiry', async () => {
      expect(await refusal(await sign({ exp: undefined }))).toEqual({
        status: 401,
        reason: 'claims',
      });
    });
  });

  describe('aud', () => {
    it('refuses a token with the default audience of GitHub', async () => {
      expect(
        await refusal(await sign({ aud: 'https://github.com/famiglio' })),
      ).toEqual({ status: 401, reason: 'audience' });
    });
  });

  describe('repository_owner_id', () => {
    it('refuses an account that is not on the list', async () => {
      expect(await refusal(await sign({ repository_owner_id: '999' }))).toEqual(
        { status: 403, reason: 'account' },
      );
    });

    it('refuses a token without the claim', async () => {
      expect(
        await refusal(await sign({ repository_owner_id: undefined })),
      ).toEqual({ status: 401, reason: 'claims' });
    });

    it('refuses a number in place of a text', async () => {
      expect(await refusal(await sign({ repository_owner_id: 111 }))).toEqual({
        status: 401,
        reason: 'claims',
      });
    });
  });

  describe('event_name', () => {
    it.each(['pull_request', 'pull_request_target', 'workflow_run', 'Push'])(
      'refuses a run of %s',
      async (event) => {
        expect(await refusal(await sign({ event_name: event }))).toEqual({
          status: 403,
          reason: 'event',
        });
      },
    );

    it('refuses a token without the claim', async () => {
      expect(await refusal(await sign({ event_name: undefined }))).toEqual({
        status: 403,
        reason: 'event',
      });
    });
  });

  describe('environment', () => {
    it('refuses a job in another environment', async () => {
      expect(await refusal(await sign({ environment: 'production' }))).toEqual({
        status: 403,
        reason: 'environment',
      });
    });

    it('refuses a job without an environment', async () => {
      expect(await refusal(await sign({ environment: undefined }))).toEqual({
        status: 403,
        reason: 'environment',
      });
    });
  });

  describe('other claims', () => {
    it.each(['repository_id', 'repository', 'ref', 'run_id'])(
      'refuses a token without %s',
      async (claim) => {
        expect(await refusal(await sign({ [claim]: undefined }))).toEqual({
          status: 401,
          reason: 'claims',
        });
      },
    );

    it('refuses a claim that is too long', async () => {
      const longName = 'a'.repeat(513);
      expect(await refusal(await sign({ repository: longName }))).toEqual({
        status: 401,
        reason: 'claims',
      });
    });
  });
});

describe('checkDefaultBranch', () => {
  const identity: WorkflowIdentity = {
    repositoryId: '222',
    repository: 'famiglio/rites',
    repositoryOwnerId: OWNER_ID,
    ref: 'refs/heads/main',
    runId: '333',
  };

  /**
   * Runs the branch check, and returns the status and the reason of its refusal.
   * @param ref - The ref of the run.
   * @returns The status and the reason.
   */
  function branchRefusal(
    ref: string,
  ): Pick<IdentityError, 'status' | 'reason'> {
    try {
      checkDefaultBranch({ ...identity, ref }, 'main');
    } catch (error) {
      return describeRefusal(error);
    }
    throw new Error('The branch check accepted the ref.');
  }

  it('accepts a run on the default branch', () => {
    expect(() => {
      checkDefaultBranch(identity, 'main');
    }).not.toThrow();
  });

  it.each([
    'refs/heads/feature',
    'refs/tags/v1.0.0',
    'refs/pull/1/merge',
    'refs/heads/main-old',
  ])('refuses a run on %s', (ref) => {
    expect(branchRefusal(ref)).toEqual({ status: 403, reason: 'branch' });
  });
});
