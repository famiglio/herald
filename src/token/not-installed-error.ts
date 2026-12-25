/**
 * @file The error for a repository without the app.
 */

/**
A repository where the app is not installed: the answer is 404.
*/
export class NotInstalledError extends Error {
  /**
  The HTTP status of the answer.
  */
  readonly status = 404;
  /**
  A short reason for the logs.
  */
  readonly reason = 'not-installed';

  /**
   * Creates the error, with a message that says what to fix.
   * @param options - The original error, as `cause`.
   */
  constructor(options?: ErrorOptions) {
    super(
      'The famiglio-herald app is not installed on this repository. Install it, then run the job again.',
      options,
    );
    this.name = 'NotInstalledError';
  }
}
