/**
 * @file What the identity check needs to know.
 */

import type { JWTVerifyGetKey } from 'jose';

/**
What the identity check needs to know.
*/
export interface IdentityOptions {
  /**
  The address of this service: the only `aud` that it accepts.
  */
  readonly audience: string;
  /**
  The IDs of the accounts that can get tokens, as GitHub writes them.
  */
  readonly allowedOwnerIds: ReadonlySet<string>;
  /**
  The public keys of GitHub, such as the result of `createRemoteJWKSet`.
  */
  readonly keys: JWTVerifyGetKey;
  /**
  The time of the check, for the tests. The default is now.
  */
  readonly now?: Date;
}
