/**
 * @file Reads a setting that has a fixed form.
 */

/**
 * Reads a required setting that must match a pattern.
 * @param name - The name of the environment variable.
 * @param value - Its value.
 * @param pattern - The pattern that a valid value matches.
 * @param expected - What the value is, with an example, for the problem.
 * @param problems - The list that gets a problem, if any.
 * @returns The value, or an empty string when it is missing or wrong.
 */
export function readPattern(
  name: string,
  value: string | undefined,
  pattern: RegExp,
  expected: string,
  problems: string[],
): string {
  if (value === undefined || value === '') {
    problems.push(`${name} is missing. Set it to ${expected}.`);
    return '';
  }
  if (!pattern.test(value)) {
    problems.push(`${name} must be ${expected}.`);
    return '';
  }
  return value;
}
