/**
 * @file Reads one claim of a token.
 */

import type { JWTPayload } from 'jose';

import { IdentityError } from './identity-error.ts';

/**
The longest text that a claim can have.
*/
const MAX_CLAIM_LENGTH = 512;

/**
 * Reads one claim, which must be a text that is not empty and not too long.
 * @param payload - The verified claims of the token.
 * @param name - The claim to read, such as `repository_id`.
 * @returns The value of the claim.
 * @throws {IdentityError} When the claim is missing or wrong.
 */
export function readClaim(payload: JWTPayload, name: string): string {
  const value = payload[name];
  if (
    typeof value !== 'string' ||
    value.length === 0 ||
    value.length > MAX_CLAIM_LENGTH
  ) {
    throw new IdentityError(
      401,
      'claims',
      `The OIDC token is missing the claim "${name}".`,
    );
  }
  return value;
}
