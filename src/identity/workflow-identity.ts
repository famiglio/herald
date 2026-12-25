/**
 * @file What the identity check gives back.
 */

/**
The workflow run that a valid OIDC token proves.
*/
export interface WorkflowIdentity {
  /**
  The ID of the repository, such as `1234567`.
  */
  readonly repositoryId: string;
  /**
  The name of the repository, such as `famiglio/rites`.
  */
  readonly repository: string;
  /**
  The ID of the account that owns the repository.
  */
  readonly repositoryOwnerId: string;
  /**
  The Git ref of the run, such as `refs/heads/main`.
  */
  readonly ref: string;
  /**
  The number that GitHub gives to the workflow run, for the logs.
  */
  readonly runId: string;
}
