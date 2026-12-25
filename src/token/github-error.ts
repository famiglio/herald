/**
 * @file The error for a call to GitHub that did not work.
 */

/**
A call to GitHub that failed, or gave an answer that Herald cannot read.
*/
export class GitHubError extends Error {
  /**
   * Creates the error.
   * @param message - What failed, without a token or a header.
   * @param options - The original error, as `cause`.
   */
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'GitHubError';
  }
}
