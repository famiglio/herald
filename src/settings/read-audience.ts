/**
 * @file Reads the address of the service.
 */

/**
 * Reads the audience: an `https` address without a path, a query or a fragment.
 * @param value - The value of `HERALD_AUDIENCE`.
 * @param problems - The list that gets a problem, if any.
 * @returns The address, such as `https://herald.example.com`.
 */
export function readAudience(
  value: string | undefined,
  problems: string[],
): string {
  if (value === undefined || value === '') {
    problems.push(
      'HERALD_AUDIENCE is missing. Set it to the address of the service.',
    );
    return '';
  }
  const url = URL.parse(value);
  if (
    url?.protocol !== 'https:' ||
    url.pathname !== '/' ||
    url.search !== '' ||
    url.hash !== '' ||
    value.endsWith('/')
  ) {
    problems.push(
      'HERALD_AUDIENCE must be an https address without a path, such as https://herald.example.com.',
    );
    return '';
  }
  return value;
}
