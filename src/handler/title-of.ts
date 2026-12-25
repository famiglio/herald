/**
 * @file The titles of the refusals.
 */

/**
 * Gives the title of a refusal.
 * @param status - 403 or 404.
 * @returns A short sentence for the `title` of the answer.
 */
export function titleOf(status: number): string {
  return status === 404 ? 'App not installed' : 'Not allowed';
}
