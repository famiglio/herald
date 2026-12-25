/**
 * @file The settings of Herald. It checks every setting at once, and stops the
 * service when one is wrong.
 */

import { readAudience } from './read-audience.ts';
import { readOwnerIds } from './read-owner-ids.ts';
import { readPattern } from './read-pattern.ts';
import { readRateLimit } from './read-rate-limit.ts';
import { SettingsError } from './settings-error.ts';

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
 * Reads and checks the settings from environment variables.
 * @param env - The environment variables, such as `process.env`.
 * @returns The checked and converted settings.
 * @throws {SettingsError} With every setting that is missing or wrong.
 */
export function readSettings(
  env: Readonly<Record<string, string | undefined>>,
): Settings {
  const problems: string[] = [];

  // 1. Read every setting. Each problem goes into the list, so that one start
  // shows all of them.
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

  // 2. Start only when all of them are right.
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
