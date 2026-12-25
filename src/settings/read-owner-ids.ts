/**
 * @file Reads the accounts that can get tokens.
 */

/**
The most accounts that the list can have.
*/
const MAX_ALLOWED_OWNERS = 1000;

/**
 * Reads the allowed accounts: GitHub IDs, separated by commas.
 * @param value - The value of `HERALD_ALLOWED_OWNER_IDS`.
 * @param problems - The list that gets a problem, if any.
 * @returns A set of the GitHub IDs.
 */
export function readOwnerIds(
  value: string | undefined,
  problems: string[],
): ReadonlySet<string> {
  const ids = (value ?? '')
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id !== '');
  if (ids.length === 0) {
    problems.push(
      'HERALD_ALLOWED_OWNER_IDS is missing. Set it to the GitHub IDs of the allowed accounts, separated by commas.',
    );
  } else if (ids.length > MAX_ALLOWED_OWNERS) {
    problems.push(
      `HERALD_ALLOWED_OWNER_IDS can have at most ${String(MAX_ALLOWED_OWNERS)} IDs.`,
    );
  } else if (ids.some((id) => !/^[1-9]\d{0,19}$/u.test(id))) {
    problems.push(
      'HERALD_ALLOWED_OWNER_IDS must have only numeric GitHub IDs, such as 123456, and not account names.',
    );
  }
  return new Set(ids);
}
