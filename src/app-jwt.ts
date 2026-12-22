/**
 * @file The signer of the app JWT: Vercel KMS signs it with the private key of
 * the app, so the key never enters the service.
 */

import { signJWT, type SignJWTOptions, type SignJWTResult } from '@vercel/kms';

/**
How long the app JWT lives, in seconds. GitHub refuses more than 600.
*/
export const APP_JWT_TTL_SECONDS = 540;

/**
How long Herald waits for Vercel KMS, in milliseconds.
*/
export const SIGNING_TIMEOUT_MS = 10_000;

/**
The settings of the signer.
*/
export interface AppJwtOptions {
  /**
  The ID of the KMS issuer that has the private key of the app.
  */
  readonly issuerId: string;
  /**
  The client ID of the GitHub App: the `iss` of the app JWT.
  */
  readonly clientId: string;
  /**
  Signs the JWT. The default is `signJWT` of `@vercel/kms`; tests give a fake.
  */
  readonly sign?: (options: SignJWTOptions) => Promise<SignJWTResult>;
  /**
  How long to wait for the signature, in milliseconds.
  */
  readonly timeoutMs?: number;
}

/**
Vercel KMS did not sign the app JWT, or did not answer in time.
*/
export class SigningError extends Error {
  /**
   * Creates the error.
   * @param message - What failed, without a token.
   * @param options - The original error, as `cause`.
   */
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'SigningError';
  }
}

/**
 * Creates the function that signs a new app JWT for each request.
 * @param options - The KMS issuer, the client ID of the app, and the time limit.
 * @returns A function that gives an app JWT that lives 540 seconds.
 */
export function createAppJwtSigner(
  options: AppJwtOptions,
): () => Promise<string> {
  const sign = options.sign ?? signJWT;
  const timeoutMs = options.timeoutMs ?? SIGNING_TIMEOUT_MS;

  return async () => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_resolve, reject) => {
      timer = setTimeout(() => {
        reject(
          new SigningError('Vercel KMS did not sign the app JWT in time.'),
        );
      }, timeoutMs);
    });

    try {
      const result = await Promise.race([
        sign({
          issuerId: options.issuerId,
          claims: { iss: options.clientId },
          ttl: APP_JWT_TTL_SECONDS,
        }),
        timeout,
      ]);
      return result.token;
    } catch (error) {
      if (error instanceof SigningError) {
        throw error;
      }
      throw new SigningError('Vercel KMS did not sign the app JWT.', {
        cause: error,
      });
    } finally {
      clearTimeout(timer);
    }
  };
}
