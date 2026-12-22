/**
 * @file Tests of the rules about which workflow runs can get a token.
 */

import { describe, expect, it } from 'vitest';

import { isAllowedEvent } from '../src/index.ts';

describe('isAllowedEvent', () => {
  it.each(['push', 'schedule', 'workflow_dispatch'])('accepts %s', (event) => {
    expect(isAllowedEvent(event)).toBe(true);
  });

  it.each([
    'pull_request',
    'pull_request_target',
    'workflow_run',
    'issue_comment',
  ])('refuses %s', (event) => {
    expect(isAllowedEvent(event)).toBe(false);
  });

  it('refuses an empty name', () => {
    expect(isAllowedEvent('')).toBe(false);
  });

  it('refuses a name with a different case', () => {
    expect(isAllowedEvent('Push')).toBe(false);
  });
});
