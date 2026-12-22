/**
 * @file The logger of Herald: JSON lines on stdout, with the shared fields,
 * and without tokens, headers or keys.
 */

import pino, { type DestinationStream, type Logger } from 'pino';

/**
 * The fields that can hold a secret, at every depth that Herald logs. The
 * service logs only flat objects of IDs, so two levels are enough.
 */
const PRIVATE_FIELDS = [
  'authorization',
  'Authorization',
  'token',
  'appJwt',
  'privateKey',
  'headers',
  'cookie',
];

/**
 * Creates the logger of the service.
 * @param destination - Where the lines go. The default is stdout.
 * @returns A pino logger that writes JSON lines.
 */
export function createLogger(destination?: DestinationStream): Logger {
  return pino(
    {
      base: { service: 'herald' },
      formatters: { level: (level) => ({ level }) },
      messageKey: 'message',
      redact: {
        paths: PRIVATE_FIELDS.flatMap((field) => [field, `*.${field}`]),
        censor: '[hidden]',
      },
      serializers: { err: pino.stdSerializers.errWithCause },
      timestamp: pino.stdTimeFunctions.isoTime,
    },
    destination,
  );
}
