/**
 * @file Proves that GitHub signed a token for Herald.
 */

import { type JWTPayload, jwtVerify } from 'jose';

import { ALLOWED_ALGORITHMS, GITHUB_OIDC_ISSUER } from './github-oidc.ts';
import type { IdentityOptions } from './identity-options.ts';
import { toIdentityError } from './to-identity-error.ts';

/**
 * Checks the signature, the issuer, the time and the audience of the token.
 * @param token - The bearer token of the request.
 * @param options - The audience and the keys of GitHub.
 * @returns The claims of the token.
 * @throws {IdentityError} When one of these checks fails.
 */
export async function verifyToken(
  token: string,
  options: IdentityOptions,
): Promise<JWTPayload> {
  try {
    const { payload } = await jwtVerify(token, options.keys, {
      algorithms: ALLOWED_ALGORITHMS,
      issuer: GITHUB_OIDC_ISSUER,
      audience: options.audience,
      requiredClaims: ['exp', 'nbf'],
      ...(options.now !== undefined && { currentDate: options.now }),
    });
    return payload;
  } catch (error) {
    throw toIdentityError(error);
  }
}
