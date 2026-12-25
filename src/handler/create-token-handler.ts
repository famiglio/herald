/**
 * @file The endpoint of Herald, `POST /token`: it checks the OIDC token of the
 * caller, and answers with a token for its repository, or with a Problem
 * Details error.
 */

import type { Logger } from 'pino';

import type { IdentityOptions } from '../identity/identity-options.ts';
import { verifyIdentity } from '../identity/verify-identity.ts';
import type { WorkflowIdentity } from '../identity/workflow-identity.ts';
import type { RateLimiter } from '../rate-limit/create-rate-limiter.ts';
import { createRepositoryToken } from '../token/create-repository-token.ts';
import type { TokenOptions } from '../token/token-options.ts';
import { COMMON_HEADERS } from './common-headers.ts';
import { handleError } from './handle-error.ts';
import { problemResponse } from './problem-response.ts';
import { randomTraceId } from './random-trace-id.ts';
import { readTraceId } from './read-trace-id.ts';

/**
What the endpoint needs.
*/
export interface HandlerOptions {
  /**
  The options of the identity check.
  */
  readonly identity: IdentityOptions;
  /**
  The options of the token step.
  */
  readonly token: TokenOptions;
  /**
  The rate limit for each repository.
  */
  readonly rateLimiter: RateLimiter;
  /**
  The logger of the service.
  */
  readonly logger: Logger;
  /**
  Creates the ID of a request when its `traceparent` is missing. The default is random.
  */
  readonly createTraceId?: () => string;
}

/**
The handler of `POST /token`, with the Request and Response of the Fetch API.
*/
export type TokenHandler = (request: Request) => Promise<Response>;

/**
The form of the `Authorization` header that the endpoint reads.
*/
const BEARER = /^Bearer ([\w.-]+)$/u;

/**
 * Creates the handler of `POST /token`.
 * @param options - The checks, the token step, the rate limit and the logger.
 * @returns A function that answers each request.
 */
export function createTokenHandler(options: HandlerOptions): TokenHandler {
  const createTraceId = options.createTraceId ?? randomTraceId;

  return async (request) => {
    // 1. Give the request an ID, so that its answer leads to its log.
    const traceId = readTraceId(request) ?? createTraceId();
    const log = options.logger.child({ trace_id: traceId });

    // 2. Refuse what is not a request for a token.
    if (request.method !== 'POST') {
      log.info({ result: 'refused', reason: 'method' }, 'token request done');
      return problemResponse(traceId, {
        status: 405,
        title: 'Method not allowed',
        detail: 'Send a POST request.',
        reason: 'method',
      });
    }

    const bearer = BEARER.exec(request.headers.get('authorization') ?? '');
    if (bearer?.[1] === undefined) {
      log.info({ result: 'refused', reason: 'no-token' }, 'token request done');
      return problemResponse(traceId, {
        status: 401,
        title: 'Not authenticated',
        detail:
          'Send the GitHub OIDC token of the workflow run in the Authorization header, as a bearer token.',
        reason: 'no-token',
      });
    }

    let identity: WorkflowIdentity | undefined;
    try {
      // 3. Check the identity first: the limit counts only proved repositories.
      identity = await verifyIdentity(bearer[1], options.identity);
      const run = {
        repository_id: identity.repositoryId,
        run_id: identity.runId,
      };

      const limit = options.rateLimiter.take(identity.repositoryId);
      if (!limit.allowed) {
        log.warn(
          { ...run, result: 'refused', reason: 'rate-limit' },
          'token request done',
        );
        return problemResponse(
          traceId,
          {
            status: 429,
            title: 'Too many requests',
            detail:
              'This repository asked for too many tokens. Try again later.',
            reason: 'rate-limit',
          },
          { 'Retry-After': String(limit.retryAfterSeconds) },
        );
      }

      // 4. Create the token. The log has only the IDs of the run.
      const token = await createRepositoryToken(identity, options.token);
      log.info({ ...run, result: 'issued' }, 'token request done');
      return Response.json(
        { token: token.token, expires_at: token.expiresAt },
        { status: 200, headers: COMMON_HEADERS },
      );
    } catch (error) {
      return handleError(error, traceId, log, identity);
    }
  };
}
