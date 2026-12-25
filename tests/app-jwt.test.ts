/**
 * @file Tests of the signer of the app JWT: what it asks Vercel KMS for, and
 * how it fails.
 */

import { afterEach, describe, expect, it, vi } from 'vitest';

import type { SignJWTOptions, SignJWTResult } from '@vercel/kms';

import {
  APP_JWT_TTL_SECONDS,
  createAppJwtSigner,
} from '../src/app-jwt/create-app-jwt-signer.ts';
import { SigningError } from '../src/app-jwt/signing-error.ts';

const ISSUER_ID = '71489803-918f-458e-8879-63092bc12c22';
const CLIENT_ID = 'Iv23liExample';

/**
 * Gives a fake answer of Vercel KMS.
 * @param token - The JWT in the answer.
 * @returns The answer.
 */
function signed(token: string): SignJWTResult {
  return { token, keyId: 'key', algorithm: 'RS256', fingerprint: 'SHA256:x' };
}

/**
 * Runs a promise, and gives back the error that it throws.
 * @param promise - The promise that must fail.
 * @returns What the promise threw, such as a SigningError.
 */
async function errorOf(promise: Promise<unknown>): Promise<unknown> {
  try {
    await promise;
  } catch (error) {
    return error;
  }
  throw new Error('The promise did not fail.');
}

afterEach(() => {
  vi.useRealTimers();
});

describe('createAppJwtSigner', () => {
  it('asks KMS for a JWT from the app, with a life under ten minutes', async () => {
    const calls: SignJWTOptions[] = [];
    const signAppJwt = createAppJwtSigner({
      issuerId: ISSUER_ID,
      clientId: CLIENT_ID,
      sign: async (options) => {
        calls.push(options);
        return signed('app.jwt.value');
      },
    });

    await expect(signAppJwt()).resolves.toBe('app.jwt.value');
    expect(calls).toEqual([
      { issuerId: ISSUER_ID, claims: { iss: CLIENT_ID }, ttl: 540 },
    ]);
    expect(APP_JWT_TTL_SECONDS).toBeLessThan(600);
  });

  it('signs a new JWT for each request', async () => {
    let count = 0;
    const signAppJwt = createAppJwtSigner({
      issuerId: ISSUER_ID,
      clientId: CLIENT_ID,
      sign: async () => {
        count += 1;
        return signed(`jwt-${String(count)}`);
      },
    });

    await expect(signAppJwt()).resolves.toBe('jwt-1');
    await expect(signAppJwt()).resolves.toBe('jwt-2');
  });

  it('keeps the error of KMS as the cause', async () => {
    const failure = new Error('forbidden');
    const signAppJwt = createAppJwtSigner({
      issuerId: ISSUER_ID,
      clientId: CLIENT_ID,
      sign: async () => {
        throw failure;
      },
    });

    const error = await errorOf(signAppJwt());

    expect(error).toBeInstanceOf(SigningError);
    expect((error as SigningError).cause).toBe(failure);
  });

  it('stops waiting when KMS does not answer in time', async () => {
    vi.useFakeTimers();
    const signAppJwt = createAppJwtSigner({
      issuerId: ISSUER_ID,
      clientId: CLIENT_ID,
      timeoutMs: 1000,
      sign: async () => new Promise<never>(() => undefined),
    });

    const result = errorOf(signAppJwt());
    await vi.advanceTimersByTimeAsync(1000);
    const error = await result;

    expect(error).toBeInstanceOf(SigningError);
    expect((error as SigningError).message).toContain('in time');
  });

  it('leaves no timer behind after a signature', async () => {
    vi.useFakeTimers();
    const signAppJwt = createAppJwtSigner({
      issuerId: ISSUER_ID,
      clientId: CLIENT_ID,
      sign: async () => signed('app.jwt.value'),
    });

    await signAppJwt();

    expect(vi.getTimerCount()).toBe(0);
  });
});
