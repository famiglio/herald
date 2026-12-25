/**
 * @file The last check of a run, when GitHub gave its default branch.
 */

import { IdentityError } from './identity-error.ts';
import type { WorkflowIdentity } from './workflow-identity.ts';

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
