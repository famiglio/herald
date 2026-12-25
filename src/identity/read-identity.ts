/**
 * @file Reads the run from the claims of its token.
 */

import type { JWTPayload } from 'jose';

import { readClaim } from './read-claim.ts';
import type { WorkflowIdentity } from './workflow-identity.ts';

/**
 * Reads the claims that Herald needs, and checks that each one is a short text.
 * @param payload - The verified claims of the token.
 * @returns The repository and the run.
 * @throws {IdentityError} When a claim is missing or wrong.
 */
export function readIdentity(payload: JWTPayload): WorkflowIdentity {
  return {
    repositoryId: readClaim(payload, 'repository_id'),
    repository: readClaim(payload, 'repository'),
    repositoryOwnerId: readClaim(payload, 'repository_owner_id'),
    ref: readClaim(payload, 'ref'),
    runId: readClaim(payload, 'run_id'),
  };
}
