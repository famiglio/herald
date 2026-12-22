/**
 * @file Rules of Herald about which workflow runs can get a token.
 */

/**
The workflow events that can get a token: never a pull request event or `workflow_run`.
*/
export const ALLOWED_EVENTS: ReadonlySet<string> = new Set([
  'push',
  'schedule',
  'workflow_dispatch',
]);

/**
 * Tells whether a workflow run that started with this event can get a token.
 * @param eventName - The `event_name` claim of the GitHub OIDC token.
 * @returns `true` only for `push`, `schedule` and `workflow_dispatch`.
 */
export function isAllowedEvent(eventName: string): boolean {
  return ALLOWED_EVENTS.has(eventName);
}
