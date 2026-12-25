/**
 * @file The facts about the OIDC tokens of GitHub Actions.
 */

/**
The issuer of the OIDC tokens of GitHub Actions.
*/
export const GITHUB_OIDC_ISSUER = 'https://token.actions.githubusercontent.com';

/**
The only signature algorithm that GitHub uses for its OIDC tokens.
*/
export const ALLOWED_ALGORITHMS = ['RS256'];
