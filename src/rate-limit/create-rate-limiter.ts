/**
 * @file A rate limit in memory: how many tokens one repository can get in one
 * minute. Each instance of the service has its own count, so the limit is
 * best-effort, as ADR 0001 keeps the service without state.
 */

import { removeOldWindows } from './remove-old-windows.ts';
import { MAX_KEYS, type Window, WINDOW_MS } from './window.ts';

/**
The answer of the rate limit for one request.
*/
export type RateLimitResult =
  | { readonly allowed: true }
  | { readonly allowed: false; readonly retryAfterSeconds: number };

/**
A rate limit that counts requests for each key.
*/
export interface RateLimiter {
  /**
   * Counts one request for a key, and says if it is allowed.
   * @param key - What to count, such as the ID of a repository.
   * @returns Whether the request is allowed, and when to try again if not.
   */
  take: (key: string) => RateLimitResult;
}

/**
 * Creates a rate limit with fixed windows of one minute.
 * @param limit - How many requests one key can make in one minute.
 * @param now - The clock, for the tests. The default is `Date.now`.
 * @returns The rate limit.
 */
export function createRateLimiter(
  limit: number,
  now: () => number = Date.now,
): RateLimiter {
  const windows = new Map<string, Window>();

  return {
    take: (key) => {
      const time = now();
      let window = windows.get(key);
      // 1. Start a new window when there is none, or when it has ended.
      if (window === undefined || time - window.start >= WINDOW_MS) {
        if (window === undefined && windows.size >= MAX_KEYS) {
          removeOldWindows(windows, time);
        }
        window = { start: time, count: 0 };
        windows.set(key, window);
      }
      // 2. Count the request, or say when to try again.
      if (window.count >= limit) {
        return {
          allowed: false,
          retryAfterSeconds: Math.ceil(
            (window.start + WINDOW_MS - time) / 1000,
          ),
        };
      }
      window.count += 1;
      return { allowed: true };
    },
  };
}
