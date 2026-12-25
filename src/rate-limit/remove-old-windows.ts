/**
 * @file Keeps the memory of the rate limit small.
 */

import { MAX_KEYS, type Window, WINDOW_MS } from './window.ts';

/**
 * Removes the windows that have ended, or the oldest one when none has, so
 * that the map never grows past its limit.
 * @param windows - The windows of the rate limit.
 * @param time - The time now, in milliseconds.
 */
export function removeOldWindows(
  windows: Map<string, Window>,
  time: number,
): void {
  for (const [key, window] of windows) {
    if (time - window.start >= WINDOW_MS) {
      windows.delete(key);
    }
  }
  if (windows.size < MAX_KEYS) {
    return;
  }
  const oldest = windows.keys().next();
  if (oldest.done !== true) {
    windows.delete(oldest.value);
  }
}
