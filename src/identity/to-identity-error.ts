/**
 * @file Explains why jose refused a token.
 */

import { errors } from 'jose';

import { IdentityError } from './identity-error.ts';

/**
The reason and the message of a claim that jose refused.
*/
const CLAIM_FAILURES: Readonly<Record<string, readonly [string, string]>> = {
  iss: ['issuer', 'Send an OIDC token of GitHub Actions.'],
  aud: [
    'audience',
    'Ask GitHub for an OIDC token with the address of Herald as the audience.',
  ],
  nbf: ['not-yet-valid', 'The OIDC token is not valid yet.'],
};

/**
 * Turns an error of jose into a 401 that says what to fix. Other errors,
 * such as a timeout while reading the keys of GitHub, stay as they are.
 * @param error - The error of `jwtVerify`.
 * @returns The error to throw.
 */
export function toIdentityError(error: unknown): unknown {
  if (error instanceof errors.JWTExpired) {
    return new IdentityError(
      401,
      'expired',
      'The OIDC token has expired. Ask GitHub for a new one.',
      { cause: error },
    );
  }

  if (error instanceof errors.JWTClaimValidationFailed) {
    const [reason, message] = CLAIM_FAILURES[error.claim] ?? [
      'claims',
      `The OIDC token is missing the claim "${error.claim}".`,
    ];
    return new IdentityError(401, reason, message, { cause: error });
  }

  return error instanceof errors.JWSSignatureVerificationFailed ||
    error instanceof errors.JWKSNoMatchingKey ||
    error instanceof errors.JOSEAlgNotAllowed ||
    error instanceof errors.JWSInvalid ||
    error instanceof errors.JWTInvalid
    ? new IdentityError(
        401,
        'signature',
        'Send an OIDC token that GitHub signed.',
        { cause: error },
      )
    : error;
}
