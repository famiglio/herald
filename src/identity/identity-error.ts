/**
 * @file The error for a run that cannot get a token.
 */

/**
The HTTP status of a refused identity: 401 when it is not proved, 403 when it is not allowed.
*/
export type IdentityStatus = 401 | 403;

/**
A workflow run that cannot get a token, with the HTTP status and a short reason for the logs.
*/
export class IdentityError extends Error {
  /**
  The HTTP status of the answer.
  */
  readonly status: IdentityStatus;
  /**
  A short reason for the logs, such as `event`.
  */
  readonly reason: string;

  /**
   * Creates the error.
   * @param status - 401 when the identity is not proved, 403 when it is not allowed.
   * @param reason - A short reason for the logs.
   * @param message - What the caller must fix, without details of other accounts.
   * @param options - The original error, as `cause`.
   */
  constructor(
    status: IdentityStatus,
    reason: string,
    message: string,
    options?: ErrorOptions,
  ) {
    super(message, options);
    this.name = 'IdentityError';
    this.status = status;
    this.reason = reason;
  }
}
