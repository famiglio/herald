/**
 * @file The endpoint of Herald, `POST /token`: it checks the OIDC token of the
 * caller, and answers with a token for its repository, or with a Problem
 * Details error.
 */

import type { Logger } from 'pino';

import { SigningError } from './app-jwt.ts';
import {
  IdentityError,
  type IdentityOptions,
  verifyIdentity,
  type WorkflowIdentity,
} from './identity.ts';
import type { RateLimiter } from './rate-limit.ts';
import {
  createRepositoryToken,
  GitHubError,
  NotInstalledError,
  type TokenOptions,
} from './token.ts';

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
The form of a valid `traceparent` header, version 00.
*/
const TRACEPARENT = /^00-([\da-f]{32})-[\da-f]{16}-[\da-f]{2}$/u;

/**
The form of the `Authorization` header that the endpoint reads.
*/
const BEARER = /^Bearer ([\w.-]+)$/u;

/**
The headers of every answer: nothing in a cache, nothing guessed by a browser.
*/
const COMMON_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};

/**
The Problem Details of an answer that is not a token.
*/
interface Problem {
  /**
  The HTTP status.
  */
  readonly status: number;
  /**
  One short sentence about the kind of problem.
  */
  readonly title: string;
  /**
  What the caller can do.
  */
  readonly detail: string;
  /**
  A short reason, the same as in the logs.
  */
  readonly reason: string;
}

/**
 * Creates the handler of `POST /token`.
 * @param options - The checks, the token step, the rate limit and the logger.
 * @returns A function that answers each request.
 */
export function createTokenHandler(options: HandlerOptions): TokenHandler {
  const createTraceId = options.createTraceId ?? randomTraceId;

  return async (request) => {
    const traceId = readTraceId(request) ?? createTraceId();
    const log = options.logger.child({ trace_id: traceId });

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

/**
 * Turns an error of the checks or of GitHub into an answer, and logs it once.
 * @param error - What the identity check or the token step threw.
 * @param traceId - The ID of the request.
 * @param log - The logger of the request.
 * @param identity - The run, when the identity check passed.
 * @returns The answer.
 */
function handleError(
  error: unknown,
  traceId: string,
  log: Logger,
  identity: WorkflowIdentity | undefined,
): Response {
  const run =
    identity === undefined
      ? {}
      : { repository_id: identity.repositoryId, run_id: identity.runId };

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

/**
 * Gives the title of a refusal.
 * @param status - 403 or 404.
 * @returns A short sentence for the `title` of the answer.
 */
function titleOf(status: number): string {
  return status === 404 ? 'App not installed' : 'Not allowed';
}

/**
 * Creates a Problem Details answer (RFC 9457).
 * @param traceId - The ID of the request, which leads to its log.
 * @param problem - The status, the title, the detail and the reason.
 * @param headers - More headers, such as `Retry-After`.
 * @returns The answer.
 */
function problemResponse(
  traceId: string,
  problem: Problem,
  headers: Readonly<Record<string, string>> = {},
): Response {
  return Response.json(
    {
      type: 'about:blank',
      title: problem.title,
      status: problem.status,
      detail: problem.detail,
      reason: problem.reason,
      trace_id: traceId,
    },
    {
      status: problem.status,
      headers: {
        ...COMMON_HEADERS,
        'Content-Type': 'application/problem+json',
        ...(problem.status === 405 && { Allow: 'POST' }),
        ...headers,
      },
    },
  );
}

/**
 * Reads the trace ID of a valid `traceparent` header.
 * @param request - The request, whose headers come from outside.
 * @returns The trace ID, or `undefined` when the header is missing or wrong.
 */
function readTraceId(request: Request): string | undefined {
  const match = TRACEPARENT.exec(request.headers.get('traceparent') ?? '');
  const traceId = match?.[1];
  return traceId === undefined || /^0+$/u.test(traceId) ? undefined : traceId;
}

/**
 * Creates a random trace ID.
 * @returns 32 hexadecimal characters, from a random UUID.
 */
function randomTraceId(): string {
  return crypto.randomUUID().replaceAll('-', '');
}
