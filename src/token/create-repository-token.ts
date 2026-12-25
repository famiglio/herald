/**
 * @file The token step of Herald: it finds the installation of the app for the
 * repository of a run, checks the default branch, and creates an installation
 * token for that one repository.
 */

import { checkDefaultBranch } from '../identity/check-default-branch.ts';
import type { WorkflowIdentity } from '../identity/workflow-identity.ts';
import { createClient } from './create-client.ts';
import { createInstallationToken } from './create-installation-token.ts';
import { findInstallation } from './find-installation.ts';
import { GitHubError } from './github-error.ts';
import { readDefaultBranch } from './read-default-branch.ts';
import type { RepositoryToken } from './repository-token.ts';
import { revokeToken } from './revoke-token.ts';
import type { TokenOptions } from './token-options.ts';

/**
The only permissions of the tokens that Herald gives.
*/
export const TOKEN_PERMISSIONS = {
  contents: 'write',
  pull_requests: 'write',
} as const;

/**
The permission of the short token that reads the default branch.
*/
const READ_PERMISSIONS = { metadata: 'read' } as const;

/**
 * The form of a repository name, such as `famiglio/rites`: an account name,
 * then a repository name that is not `.` or `..`, so that it stays one path.
 */
const REPOSITORY_NAME = /^[A-Za-z\d-]{1,39}\/(?!\.{1,2}$)[\w.-]{1,100}$/u;

/**
 * Creates a token for the repository of a run, after the check of its default branch.
 * @param identity - The run that the OIDC token proves.
 * @param options - The signer of the app JWT, and how to call GitHub.
 * @returns The token, for that one repository, with only contents and pull requests write.
 * @throws {NotInstalledError} When the app is not installed on the repository.
 * @throws {IdentityError} When the run is not on the default branch.
 * @throws {GitHubError} When GitHub fails or gives an answer that Herald cannot read.
 */
export async function createRepositoryToken(
  identity: WorkflowIdentity,
  options: TokenOptions,
): Promise<RepositoryToken> {
  // 1. The name goes into the paths of the API, so refuse one that could
  // change them.
  if (!REPOSITORY_NAME.test(identity.repository)) {
    throw new GitHubError(
      'The repository name of the OIDC token is not valid.',
    );
  }
  const repositoryId = Number(identity.repositoryId);
  if (!Number.isSafeInteger(repositoryId) || repositoryId <= 0) {
    throw new GitHubError('The repository ID of the OIDC token is not valid.');
  }

  // 2. Find where the app is installed.
  const github = createClient(options);
  const appJwt = await options.signAppJwt();
  const installationId = await findInstallation(
    github,
    appJwt,
    identity.repository,
  );

  // 3. Read the default branch with a short token that can do nothing else, and
  // end it at once, also after an error.
  const readToken = await createInstallationToken(
    github,
    appJwt,
    installationId,
    repositoryId,
    READ_PERMISSIONS,
  );
  let defaultBranch: string;
  try {
    defaultBranch = await readDefaultBranch(
      github,
      readToken.token,
      identity.repository,
    );
  } finally {
    await revokeToken(github, readToken.token);
  }

  // 4. Only a run on that branch gets the real token.
  checkDefaultBranch(identity, defaultBranch);

  return createInstallationToken(
    github,
    appJwt,
    installationId,
    repositoryId,
    TOKEN_PERMISSIONS,
  );
}
