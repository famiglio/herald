/**
 * @file Reads the ID that the caller gave to its request.
 */

/**
The form of a valid `traceparent` header, version 00.
*/
const TRACEPARENT = /^00-([\da-f]{32})-[\da-f]{16}-[\da-f]{2}$/u;

/**
 * Reads the trace ID of a valid `traceparent` header.
 * @param request - The request, whose headers come from outside.
 * @returns The trace ID, or `undefined` when the header is missing or wrong.
 */
export function readTraceId(request: Request): string | undefined {
  const match = TRACEPARENT.exec(request.headers.get('traceparent') ?? '');
  const traceId = match?.[1];
  return traceId === undefined || /^0+$/u.test(traceId) ? undefined : traceId;
}
