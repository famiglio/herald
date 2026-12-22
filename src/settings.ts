/**
 * @file The settings of Herald: the only module that reads the environment.
 * It checks every setting at once, and stops the service when one is wrong.
 */

/**
The settings of the service, checked and converted.
*/
export interface Settings {
  /**
  The address of the service: the only `aud` of the OIDC tokens that it accepts.
  */
  readonly audience: string;
  /**
  The IDs of the accounts that can get tokens.
  */
  readonly allowedOwnerIds: ReadonlySet<string>;
  /**
  How many tokens one repository can get in one minute, in one instance.
  */
  readonly rateLimitPerMinute: number;
  /**
  The ID of the Vercel KMS issuer that has the private key of the app.
  */
  readonly kmsIssuerId: string;
  /**
  The client ID of the GitHub App.
  */
  readonly appClientId: string;
}

/**
A setting that is missing or wrong. The message names it, never its value.
*/
export class SettingsError extends Error {
  /**
   * Creates the error, with every problem on its own line.
   * @param problems - One sentence for each setting that is missing or wrong.
   */
  constructor(problems: readonly string[]) {
    super(`Herald cannot start:\n- ${problems.join('\n- ')}`);
    this.name = 'SettingsError';
  }
}

/**
The most accounts that the list can have.
*/
const MAX_ALLOWED_OWNERS = 1000;

/**
The default limit of tokens for one repository in one minute.
*/
const DEFAULT_RATE_LIMIT_PER_MINUTE = 10;

/**
 * Reads and checks the settings from environment variables.
 * @param env - The environment variables, such as `process.env`.
 * @returns The checked and converted settings.
 * @throws {SettingsError} With every setting that is missing or wrong.
 */
export function readSettings(
  env: Readonly<Record<string, string | undefined>>,
): Settings {
  const problems: string[] = [];

  const audience = readAudience(env['HERALD_AUDIENCE'], problems);
  const allowedOwnerIds = readOwnerIds(
    env['HERALD_ALLOWED_OWNER_IDS'],
    problems,
  );
  const rateLimitPerMinute = readRateLimit(
    env['HERALD_RATE_LIMIT_PER_MINUTE'],
    problems,
  );

  const kmsIssuerId = readPattern(
    'HERALD_KMS_ISSUER_ID',
    env['HERALD_KMS_ISSUER_ID'],
    /^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/u,
    'the ID of the KMS issuer, such as 71489803-918f-458e-8879-63092bc12c22',
    problems,
  );
  const appClientId = readPattern(
    'HERALD_APP_CLIENT_ID',
    env['HERALD_APP_CLIENT_ID'],
    /^Iv[\w.]{4,60}$/u,
    'the client ID of the GitHub App, such as Iv23liExample',
    problems,
  );

  if (problems.length > 0) {
    throw new SettingsError(problems);
  }
  return {
    audience,
    allowedOwnerIds,
    rateLimitPerMinute,
    kmsIssuerId,
    appClientId,
  };
}

/**
 * Reads the audience: an `https` address without a path, a query or a fragment.
 * @param value - The value of `HERALD_AUDIENCE`.
 * @param problems - The list that gets a problem, if any.
 * @returns The address, such as `https://herald.example.com`.
 */
function readAudience(value: string | undefined, problems: string[]): string {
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

/**
 * Reads the allowed accounts: GitHub IDs, separated by commas.
 * @param value - The value of `HERALD_ALLOWED_OWNER_IDS`.
 * @param problems - The list that gets a problem, if any.
 * @returns A set of the GitHub IDs.
 */
function readOwnerIds(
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

/**
 * Reads the limit of tokens for one repository in one minute.
 * @param value - The value of `HERALD_RATE_LIMIT_PER_MINUTE`.
 * @param problems - The list that gets a problem, if any.
 * @returns The limit, from 1 to 1000.
 */
function readRateLimit(value: string | undefined, problems: string[]): number {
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

/**
 * Reads a required setting that must match a pattern.
 * @param name - The name of the environment variable.
 * @param value - Its value.
 * @param pattern - The pattern that a valid value matches.
 * @param expected - What the value is, with an example, for the problem.
 * @param problems - The list that gets a problem, if any.
 * @returns The value, or an empty string when it is missing or wrong.
 */
function readPattern(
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
