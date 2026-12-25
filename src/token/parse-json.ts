/**
 * @file Reads the body of an answer.
 */

/**
 * Reads a JSON answer, or nothing when the answer is empty or not JSON.
 * @param text - The body of the answer.
 * @returns The parsed value, or `undefined`.
 */
export function parseJson(text: string): unknown {
  if (text.length === 0) {
    return undefined;
  }
  try {
    return JSON.parse(text) as unknown;
  } catch {
    // An answer that is not JSON has no field to read: the checks refuse it.
    return undefined;
  }
}
