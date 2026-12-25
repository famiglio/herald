/**
 * @file Reads a field of an answer that can hold anything.
 */

/**
 * Reads one field of a JSON object.
 * @param data - The parsed answer.
 * @param field - The field to read, such as `token`.
 * @returns Its value, or `undefined` when the answer is not an object.
 */
export function readField(data: unknown, field: string): unknown {
  // Any object can be read by key.
  return typeof data === 'object' && data !== null
    ? (data as Record<string, unknown>)[field]
    : undefined;
}
