/**
 * @file The identity check of Herald: it reads the GitHub OIDC token of a
 * workflow run, and decides if that run can get a token.
 */

import { IdentityError } from './identity-error.ts';
import type { IdentityOptions } from './identity-options.ts';
import { readIdentity } from './read-identity.ts';
import { verifyToken } from './verify-token.ts';
import type { WorkflowIdentity } from './workflow-identity.ts';

/**
The longest bearer token that the check reads. GitHub tokens are near 1,000 characters.
*/
export const MAX_TOKEN_LENGTH = 8192;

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
  // 1. Refuse a text that cannot be a token, before any other work.
  if (token.length === 0 || token.length > MAX_TOKEN_LENGTH) {
    throw new IdentityError(
      401,
      'token-size',
      'Send the GitHub OIDC token of the workflow run as the bearer token.',
    );
  }

  // 2. Prove who runs the workflow. Before this line, no claim can be trusted.
  const payload = await verifyToken(token, options);
  const identity = readIdentity(payload);

  // 3. Check that this account, this event and this environment are allowed.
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
