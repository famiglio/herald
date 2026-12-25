/**
 * @file The Vercel Function of Herald. It reads the settings once when the
 * instance starts, and answers `POST /token` with the handler.
 */

import { createRemoteJWKSet } from 'jose';

import { createAppJwtSigner } from '../src/app-jwt/create-app-jwt-signer.ts';
import { createLogger } from '../src/create-logger.ts';
import { createTokenHandler } from '../src/handler/create-token-handler.ts';
import { GITHUB_OIDC_ISSUER } from '../src/identity/github-oidc.ts';
import { createRateLimiter } from '../src/rate-limit/create-rate-limiter.ts';
import { readSettings, type Settings } from '../src/settings/read-settings.ts';

/**
How long Herald waits for the public keys of GitHub, in milliseconds.
*/
const JWKS_TIMEOUT_MS = 5000;

const logger = createLogger();

let settings: Settings;
try {
  settings = readSettings(process.env);
} catch (error) {
  logger.fatal({ err: error }, 'herald cannot start');
  throw error;
}

const handler = createTokenHandler({
  identity: {
    audience: settings.audience,
    allowedOwnerIds: settings.allowedOwnerIds,
    keys: createRemoteJWKSet(
      new URL(`${GITHUB_OIDC_ISSUER}/.well-known/jwks`),
      { timeoutDuration: JWKS_TIMEOUT_MS },
    ),
  },
  token: {
    signAppJwt: createAppJwtSigner({
      issuerId: settings.kmsIssuerId,
      clientId: settings.appClientId,
    }),
  },
  rateLimiter: createRateLimiter(settings.rateLimitPerMinute),
  logger,
});

export default { fetch: handler };
