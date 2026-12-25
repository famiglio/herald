/**
 * @file Tests of the settings: every setting is checked at once, and an error
 * names the setting without its value.
 */

import { describe, expect, it } from 'vitest';

import { readSettings } from '../src/settings/read-settings.ts';
import { SettingsError } from '../src/settings/settings-error.ts';

const VALID_ENV = {
  HERALD_AUDIENCE: 'https://herald.example.com',
  HERALD_ALLOWED_OWNER_IDS: '111, 222',
  HERALD_KMS_ISSUER_ID: '71489803-918f-458e-8879-63092bc12c22',
  HERALD_APP_CLIENT_ID: 'Iv23liExample',
};

/**
 * Reads the settings, and returns the message of the error.
 * @param env - The environment variables.
 * @returns The message.
 */
function settingsProblem(env: Record<string, string | undefined>): string {
  try {
    readSettings(env);
  } catch (error) {
    if (error instanceof SettingsError) {
      return error.message;
    }
    throw error;
  }
  throw new Error('The settings were accepted.');
}

describe('readSettings', () => {
  it('reads valid settings, with the default rate limit', () => {
    expect(readSettings(VALID_ENV)).toEqual({
      audience: 'https://herald.example.com',
      allowedOwnerIds: new Set(['111', '222']),
      rateLimitPerMinute: 10,
      kmsIssuerId: '71489803-918f-458e-8879-63092bc12c22',
      appClientId: 'Iv23liExample',
    });
  });

  it('reads the rate limit as a number', () => {
    expect(
      readSettings({ ...VALID_ENV, HERALD_RATE_LIMIT_PER_MINUTE: '25' })
        .rateLimitPerMinute,
    ).toBe(25);
  });

  it('names every missing setting at once', () => {
    const message = settingsProblem({});
    expect(message).toContain('HERALD_AUDIENCE is missing');
    expect(message).toContain('HERALD_ALLOWED_OWNER_IDS is missing');
    expect(message).toContain('HERALD_KMS_ISSUER_ID is missing');
    expect(message).toContain('HERALD_APP_CLIENT_ID is missing');
  });

  it.each([
    // The test needs a plain http address, which the service must refuse.
    // eslint-disable-next-line unicorn/prefer-https -- the refused value of the test.
    'http://herald.example.com',
    'https://herald.example.com/',
    'https://herald.example.com/token',
    'https://herald.example.com?x=1',
    'not a url',
  ])('refuses the audience %s', (audience) => {
    expect(
      settingsProblem({ ...VALID_ENV, HERALD_AUDIENCE: audience }),
    ).toContain('HERALD_AUDIENCE must be an https address');
  });

  it.each(['famiglio', '111,abc', '0', '-1', '1.5'])(
    'refuses the account list %s',
    (ids) => {
      expect(
        settingsProblem({ ...VALID_ENV, HERALD_ALLOWED_OWNER_IDS: ids }),
      ).toContain('HERALD_ALLOWED_OWNER_IDS must have only numeric GitHub IDs');
    },
  );

  it('refuses a list of only commas', () => {
    expect(
      settingsProblem({ ...VALID_ENV, HERALD_ALLOWED_OWNER_IDS: ' , ,' }),
    ).toContain('HERALD_ALLOWED_OWNER_IDS is missing');
  });

  it('refuses a list that is too long', () => {
    const ids = Array.from({ length: 1001 }, (_, index) =>
      String(index + 1),
    ).join(',');
    expect(
      settingsProblem({ ...VALID_ENV, HERALD_ALLOWED_OWNER_IDS: ids }),
    ).toContain('at most 1000 IDs');
  });

  it.each(['0', '1001', 'ten', '5.5', '-3'])(
    'refuses the rate limit %s',
    (limit) => {
      expect(
        settingsProblem({ ...VALID_ENV, HERALD_RATE_LIMIT_PER_MINUTE: limit }),
      ).toContain('HERALD_RATE_LIMIT_PER_MINUTE must be a whole number');
    },
  );

  it('does not repeat a wrong value in the message', () => {
    const value = 'https://secret-value.example.com/path';
    expect(
      settingsProblem({ ...VALID_ENV, HERALD_AUDIENCE: value }),
    ).not.toContain(value);
  });

  it.each(['iss_example', '71489803-918F-458E-8879-63092BC12C22', '71489803'])(
    'refuses the KMS issuer ID %s',
    (id) => {
      expect(
        settingsProblem({ ...VALID_ENV, HERALD_KMS_ISSUER_ID: id }),
      ).toContain('HERALD_KMS_ISSUER_ID must be the ID of the KMS issuer');
    },
  );

  it.each(['123456', 'famiglio-herald', 'Iv1', 'Iv23li example'])(
    'refuses the client ID %s',
    (id) => {
      expect(
        settingsProblem({ ...VALID_ENV, HERALD_APP_CLIENT_ID: id }),
      ).toContain(
        'HERALD_APP_CLIENT_ID must be the client ID of the GitHub App',
      );
    },
  );
});
