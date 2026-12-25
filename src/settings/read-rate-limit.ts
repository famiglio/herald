/**
 * @file Reads the limit of tokens.
 */

/**
The default limit of tokens for one repository in one minute.
*/
const DEFAULT_RATE_LIMIT_PER_MINUTE = 10;

/**
 * Reads the limit of tokens for one repository in one minute.
 * @param value - The value of `HERALD_RATE_LIMIT_PER_MINUTE`.
 * @param problems - The list that gets a problem, if any.
 * @returns The limit, from 1 to 1000.
 */
export function readRateLimit(
  value: string | undefined,
  problems: string[],
): number {
  if (value === undefined || value === '') {
    return DEFAULT_RATE_LIMIT_PER_MINUTE;
  }
  const limit = Number(value);
  if (!/^\d+$/u.test(value) || limit < 1 || limit > 1000) {
    problems.push(
      'HERALD_RATE_LIMIT_PER_MINUTE must be a whole number from 1 to 1000.',
    );
    return DEFAULT_RATE_LIMIT_PER_MINUTE;
  }
  return limit;
}
