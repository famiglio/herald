/**
 * @file The function that calls the GitHub API.
 */

import { GitHubError } from './github-error.ts';
import { parseJson } from './parse-json.ts';
import {
  GITHUB_API_URL,
  GITHUB_TIMEOUT_MS,
  type TokenOptions,
} from './token-options.ts';

/**
One call to the GitHub API, with its answer.
*/
export type GitHubCall = (
  method: string,
  path: string,
  bearer: string,
  body?: unknown,
) => Promise<{ readonly status: number; readonly data: unknown }>;

/**
 * Creates the function that calls GitHub, with the headers of the API and a time limit.
 * @param options - How to call GitHub.
 * @returns The function.
 */
export function createClient(options: TokenOptions): GitHubCall {
  const send = options.fetch ?? fetch;
  const apiUrl = options.apiUrl ?? GITHUB_API_URL;
  const timeoutMs = options.timeoutMs ?? GITHUB_TIMEOUT_MS;

  return async (method, path, bearer, body) => {
    let response: Response;
    try {
      response = await send(`${apiUrl}${path}`, {
        method,
        headers: {
          Accept: 'application/vnd.github+json',
          Authorization: `Bearer ${bearer}`,
          'X-GitHub-Api-Version': '2022-11-28',
          ...(body !== undefined && { 'Content-Type': 'application/json' }),
        },
        ...(body !== undefined && { body: JSON.stringify(body) }),
        signal: AbortSignal.timeout(timeoutMs),
      });
    } catch (error) {
      throw new GitHubError(`The call ${method} ${path} to GitHub failed.`, {
        cause: error,
      });
    }
    const text = await response.text();
    return { status: response.status, data: parseJson(text) };
  };
}
