/**
 * @file What the token step needs to call GitHub.
 */

/**
The address of the GitHub REST API.
*/
export const GITHUB_API_URL = 'https://api.github.com';

/**
The time limit of each call to GitHub, in milliseconds.
*/
export const GITHUB_TIMEOUT_MS = 10_000;

/**
What the token step needs.
*/
export interface TokenOptions {
  /**
  Signs the JWT of the GitHub App, such as with Vercel KMS. The code never holds the key.
  */
  readonly signAppJwt: () => Promise<string>;
  /**
  The function that calls GitHub. The default is the global `fetch`.
  */
  readonly fetch?: typeof fetch;
  /**
  The address of the GitHub API. The default is {@link GITHUB_API_URL}.
  */
  readonly apiUrl?: string;
  /**
  The time limit of each call, in milliseconds. The default is {@link GITHUB_TIMEOUT_MS}.
  */
  readonly timeoutMs?: number;
}
