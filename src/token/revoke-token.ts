/**
 * @file Ends a token before its time.
 */

import type { GitHubCall } from './create-client.ts';

/**
 * Ends an installation token at once. A failure is ignored: GitHub ends the
 * token within one hour, and this token never leaves the service.
 * @param github - The function that calls GitHub.
 * @param token - The token to end.
 */
export async function revokeToken(
  github: GitHubCall,
  token: string,
): Promise<void> {
  try {
    await github('DELETE', '/installation/token', token);
  } catch {
    // The token can only read metadata, and expires by itself.
  }
}
