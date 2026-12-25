/**
 * @file What Herald gives to a workflow run.
 */

/**
The token that Herald gives to a workflow run.
*/
export interface RepositoryToken {
  /**
  The installation token.
  */
  readonly token: string;
  /**
  When GitHub ends the token, as an ISO 8601 date.
  */
  readonly expiresAt: string;
}
