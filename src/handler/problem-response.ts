/**
 * @file The answer of a request that gets no token.
 */

import { COMMON_HEADERS } from './common-headers.ts';

/**
The Problem Details of an answer that is not a token.
*/
export interface Problem {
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
 * Creates a Problem Details answer (RFC 9457).
 * @param traceId - The ID of the request, which leads to its log.
 * @param problem - The status, the title, the detail and the reason.
 * @param headers - More headers, such as `Retry-After`.
 * @returns The answer.
 */
export function problemResponse(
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
