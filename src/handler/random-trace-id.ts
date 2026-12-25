/**
 * @file Creates the ID of a request that has none.
 */

/**
 * Creates a random trace ID.
 * @returns 32 hexadecimal characters, from a random UUID.
 */
export function randomTraceId(): string {
  return crypto.randomUUID().replaceAll('-', '');
}
