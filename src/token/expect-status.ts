/**
 * @file Checks how GitHub answered.
 */

import { GitHubError } from './github-error.ts';

/**
 * Checks the status of an answer of GitHub.
 * @param status - The status of the answer.
 * @param expected - The status of a success.
 * @param action - What Herald tried to do, for the message.
 * @throws {GitHubError} When the status is another one.
 */
export function expectStatus(
  status: number,
  expected: number,
  action: string,
): void {
  if (status !== expected) {
    throw new GitHubError(
      `GitHub answered ${String(status)} when Herald tried to ${action}.`,
    );
  }
}
