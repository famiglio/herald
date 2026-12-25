/**
 * @file Asks GitHub for the default branch of a repository.
 */

import type { GitHubCall } from './create-client.ts';
import { expectStatus } from './expect-status.ts';
import { GitHubError } from './github-error.ts';
import { readField } from './read-field.ts';

/**
 * Reads the default branch of a repository from the GitHub API.
 * @param github - The function that calls GitHub.
 * @param token - An installation token that can read the repository.
 * @param repository - The repository, such as `famiglio/rites`.
 * @returns The default branch, such as `main`.
 */
export async function readDefaultBranch(
  github: GitHubCall,
  token: string,
  repository: string,
): Promise<string> {
  const { status, data } = await github('GET', `/repos/${repository}`, token);
  expectStatus(status, 200, 'read the repository');
  const branch = readField(data, 'default_branch');
  if (typeof branch !== 'string' || branch.length === 0) {
    throw new GitHubError('GitHub gave a repository without a default branch.');
  }
  return branch;
}
