/**
 * @file The error for a JWT that Vercel KMS did not sign.
 */

/**
Vercel KMS did not sign the app JWT, or did not answer in time.
*/
export class SigningError extends Error {
  /**
   * Creates the error.
   * @param message - What failed, without a token.
   * @param options - The original error, as `cause`.
   */
  constructor(message: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'SigningError';
  }
}
