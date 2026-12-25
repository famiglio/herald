/**
 * @file The windows of time that the rate limit counts.
 */

/**
The length of one window, in milliseconds.
*/
export const WINDOW_MS = 60_000;

/**
The most repositories that one instance counts at a time.
*/
export const MAX_KEYS = 10_000;

/**
The count of one key in its window.
*/
export interface Window {
  /**
  When the window started, in milliseconds.
  */
  readonly start: number;
  /**
  How many requests the window has.
  */
  count: number;
}
