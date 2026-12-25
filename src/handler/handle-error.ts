/**
 * @file Decides what the caller sees of an error.
 */

import type { Logger } from 'pino';

import { SigningError } from '../app-jwt/signing-error.ts';
import { IdentityError } from '../identity/identity-error.ts';
import type { WorkflowIdentity } from '../identity/workflow-identity.ts';
import { GitHubError } from '../token/github-error.ts';
import { NotInstalledError } from '../token/not-installed-error.ts';
import { problemResponse } from './problem-response.ts';
import { titleOf } from './title-of.ts';

/**
 * Turns an error of the checks or of GitHub into an answer, and logs it once.
 * @param error - What the identity check or the token step threw.
 * @param traceId - The ID of the request.
 * @param log - The logger of the request.
 * @param identity - The run, when the identity check passed.
 * @returns The answer.
 */
export function handleError(
  error: unknown,
  traceId: string,
  log: Logger,
  identity: WorkflowIdentity | undefined,
): Response {
  const run =
    identity === undefined
      ? {}
      : { repository_id: identity.repositoryId, run_id: identity.runId };

  // 1. The caller can fix a refusal, so the answer says how.
  if (error instanceof IdentityError || error instanceof NotInstalledError) {
    log.info(
      { ...run, result: 'refused', reason: error.reason },
      'token request done',
    );
    return problemResponse(traceId, {
      status: error.status,
      title: error.status === 401 ? 'Not authenticated' : titleOf(error.status),
      detail: error.message,
      reason: error.reason,
    });
  }

  // 2. Another service failed. The details stay in the log.
  if (error instanceof SigningError) {
    log.error(
      { ...run, result: 'failed', reason: 'signing', err: error },
      'token request done',
    );
    return problemResponse(traceId, {
      status: 502,
      title: 'The key service did not answer as expected',
      detail: 'Herald could not create the token. Try again later.',
      reason: 'signing',
    });
  }

  if (error instanceof GitHubError) {
    log.error(
      { ...run, result: 'failed', reason: 'github', err: error },
      'token request done',
    );
    return problemResponse(traceId, {
      status: 502,
      title: 'GitHub did not answer as expected',
      detail: 'Herald could not create the token. Try again later.',
      reason: 'github',
    });
  }

  // 3. Nobody expected this one.
  log.error(
    { ...run, result: 'failed', reason: 'internal', err: error },
    'token request done',
  );
  return problemResponse(traceId, {
    status: 500,
    title: 'Something went wrong',
    detail: 'Herald could not create the token. Try again later.',
    reason: 'internal',
  });
}
