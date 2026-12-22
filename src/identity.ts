/**
 * @file The identity check of Herald: it reads the GitHub OIDC token of a
 * workflow run, and decides if that run can get a token.
 */

import { errors, type JWTPayload, jwtVerify, type JWTVerifyGetKey } from 'jose';

/**
The issuer of the OIDC tokens of GitHub Actions.
*/
export const GITHUB_OIDC_ISSUER = 'https://token.actions.githubusercontent.com';

/**
The only signature algorithm that GitHub uses for its OIDC tokens.
*/
export const ALLOWED_ALGORITHMS = ['RS256'];

/**
The longest bearer token that the check reads. GitHub tokens are near 1,000 characters.
*/
export const MAX_TOKEN_LENGTH = 8192;

/**
The longest text that a claim can have.
*/
const MAX_CLAIM_LENGTH = 512;

/**
The workflow events that can get a token: never a pull request event or `workflow_run`.
*/
export const ALLOWED_EVENTS: ReadonlySet<string> = new Set([
  'push',
  'schedule',
  'workflow_dispatch',
]);

/**
The only GitHub environment whose jobs can get a token.
*/
export const RELEASE_ENVIRONMENT = 'release';

/**
The HTTP status of a refused identity: 401 when it is not proved, 403 when it is not allowed.
*/
export type IdentityStatus = 401 | 403;

/**
What the identity check needs to know.
*/
export interface IdentityOptions {
  /**
  The address of this service: the only `aud` that it accepts.
  */
  readonly audience: string;
  /**
  The IDs of the accounts that can get tokens, as GitHub writes them.
  */
  readonly allowedOwnerIds: ReadonlySet<string>;
  /**
  The public keys of GitHub, such as the result of `createRemoteJWKSet`.
  */
  readonly keys: JWTVerifyGetKey;
  /**
  The time of the check, for the tests. The default is now.
  */
  readonly now?: Date;
}

/**
The workflow run that a valid OIDC token proves.
*/
export interface WorkflowIdentity {
  /**
  The ID of the repository, such as `1234567`.
  */
  readonly repositoryId: string;
  /**
  The name of the repository, such as `famiglio/rites`.
  */
  readonly repository: string;
  /**
  The ID of the account that owns the repository.
  */
  readonly repositoryOwnerId: string;
  /**
  The Git ref of the run, such as `refs/heads/main`.
  */
  readonly ref: string;
  /**
  The number that GitHub gives to the workflow run, for the logs.
  */
  readonly runId: string;
}

/**
A workflow run that cannot get a token, with the HTTP status and a short reason for the logs.
*/
export class IdentityError extends Error {
  /**
  The HTTP status of the answer.
  */
  readonly status: IdentityStatus;
  /**
  A short reason for the logs, such as `event`.
  */
  readonly reason: string;

  /**
   * Creates the error.
   * @param status - 401 when the identity is not proved, 403 when it is not allowed.
   * @param reason - A short reason for the logs.
   * @param message - What the caller must fix, without details of other accounts.
   * @param options - The original error, as `cause`.
   */
  constructor(
    status: IdentityStatus,
    reason: string,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'IdentityError';
    this.status = status;
    this.reason = reason;
  }
}

/**
 * Checks the GitHub OIDC token of a workflow run: its signature, issuer,
 * time, audience, account, event and environment, in this order.
 * @param token - The bearer token of the request.
 * @param options - The audience, the allowed accounts and the keys of GitHub.
 * @returns The repository and the run that the token proves.
 * @throws {IdentityError} When the run cannot get a token.
 */
export async function verifyIdentity(
  token: string,
  options: IdentityOptions,
): Promise<WorkflowIdentity> {
  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    throw new IdentityError(
      401,
      'token-size',
      'Send the GitHub OIDC token of the workflow run as the bearer token.',
    );
  }

  const payload = await verifyToken(token, options);
  const identity = readIdentity(payload);

  if (!options.allowedOwnerIds.has(identity.repositoryOwnerId)) {
    throw new IdentityError(
      403,
      'account',
      'This account is not allowed to use Herald. Ask to be added to the allowed accounts.',
    );
  }

  const eventName = payload['event_name'];
  if (typeof eventName !== 'string' || !ALLOWED_EVENTS.has(eventName)) {
    throw new IdentityError(
      403,
      'event',
      'Herald gives tokens only to runs of push, schedule and workflow_dispatch.',
    );
  }

  if (payload['environment'] !== RELEASE_ENVIRONMENT) {
    throw new IdentityError(
      403,
      'environment',
      `Run the job in the GitHub environment "${RELEASE_ENVIRONMENT}".`,
    );
  }

  return identity;
}

/**
 * Checks that the run is on the default branch of its repository.
 * @param identity - The run that the OIDC token proves.
 * @param defaultBranch - The default branch, read from the GitHub API and not from the caller.
 * @throws {IdentityError} When the run is on another ref.
 */
export function checkDefaultBranch(
  identity: WorkflowIdentity,
  defaultBranch: string,
): void {
  if (identity.ref !== `refs/heads/${defaultBranch}`) {
    throw new IdentityError(
      403,
      'branch',
      'Herald gives tokens only to runs on the default branch.',
    );
  }
}

/**
 * Checks the signature, the issuer, the time and the audience of the token.
 * @param token - The bearer token of the request.
 * @param options - The audience and the keys of GitHub.
 * @returns The claims of the token.
 * @throws {IdentityError} When one of these checks fails.
 */
async function verifyToken(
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
function toIdentityError(error: unknown): unknown {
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

/**
 * Reads the claims that Herald needs, and checks that each one is a short text.
 * @param payload - The verified claims of the token.
 * @returns The repository and the run.
 * @throws {IdentityError} When a claim is missing or wrong.
 */
function readIdentity(payload: JWTPayload): WorkflowIdentity {
  return {
    repositoryId: readClaim(payload, 'repository_id'),
    repository: readClaim(payload, 'repository'),
    repositoryOwnerId: readClaim(payload, 'repository_owner_id'),
    ref: readClaim(payload, 'ref'),
    runId: readClaim(payload, 'run_id'),
  };
}

/**
 * Reads one claim, which must be a text that is not empty and not too long.
 * @param payload - The verified claims of the token.
 * @param name - The claim to read, such as `repository_id`.
 * @returns The value of the claim.
 * @throws {IdentityError} When the claim is missing or wrong.
 */
function readClaim(payload: JWTPayload, name: string): string {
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
