/**
 * @file Finds where the app is installed.
 */

import type { GitHubCall } from './create-client.ts';
import { expectStatus } from './expect-status.ts';
import { GitHubError } from './github-error.ts';
import { NotInstalledError } from './not-installed-error.ts';
import { readField } from './read-field.ts';

/**
 * Finds the installation of the app for a repository.
 * @param github - The function that calls GitHub.
 * @param appJwt - A JWT that the app signed, valid for a few minutes.
 * @param repository - The repository, such as `famiglio/rites`.
 * @returns The ID of the installation.
 * @throws {NotInstalledError} When the app is not installed there.
 */
export async function findInstallation(
  github: GitHubCall,
  appJwt: string,
  repository: string,
): Promise<number> {
  const { status, data } = await github(
    'GET',
    `/repos/${repository}/installation`,
    appJwt,
  );
  if (status === 404) {
    throw new NotInstalledError();
  }
  expectStatus(status, 200, 'find the installation');
  const id = readField(data, 'id');
  if (typeof id !== 'number' || !Number.isSafeInteger(id) || id <= 0) {
    throw new GitHubError('GitHub gave an installation without a valid ID.');
  }
  return id;
}
