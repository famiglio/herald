/**
 * @file Asks GitHub for a token of the app.
 */

import type { GitHubCall } from './create-client.ts';
import { expectStatus } from './expect-status.ts';
import { GitHubError } from './github-error.ts';
import { readField } from './read-field.ts';
import type { RepositoryToken } from './repository-token.ts';

/**
 * Creates an installation token for one repository, with the permissions given.
 * @param github - The function that calls GitHub.
 * @param appJwt - A JWT that the app signed, valid for a few minutes.
 * @param installationId - Which installation of the app gives the token.
 * @param repositoryId - The only repository of the token.
 * @param permissions - The only permissions of the token.
 * @returns The token and its expiry.
 */
export async function createInstallationToken(
  github: GitHubCall,
  appJwt: string,
  installationId: number,
  repositoryId: number,
  permissions: Readonly<Record<string, string>>,
): Promise<RepositoryToken> {
  const { status, data } = await github(
    'POST',
    `/app/installations/${String(installationId)}/access_tokens`,
    appJwt,
    { repository_ids: [repositoryId], permissions },
  );
  expectStatus(status, 201, 'create the installation token');
  const token = readField(data, 'token');
  if (typeof token !== 'string' || token.length === 0) {
    throw new GitHubError('GitHub gave an installation token that is empty.');
  }
  const expiresAt = readField(data, 'expires_at');
  if (typeof expiresAt !== 'string' || Number.isNaN(Date.parse(expiresAt))) {
    throw new GitHubError(
      'GitHub gave an installation token without an expiry.',
    );
  }
  return { token, expiresAt };
}
