/**
 * @file A rate limit in memory: how many tokens one repository can get in one
 * minute. Each instance of the service has its own count, so the limit is
 * best-effort, as ADR 0001 keeps the service without state.
 */

/**
The length of one window, in milliseconds.
*/
const WINDOW_MS = 60_000;

/**
The most repositories that one instance counts at a time.
*/
const MAX_KEYS = 10_000;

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
The count of one key in its window.
*/
interface Window {
  /**
  When the window started, in milliseconds.
  */
  readonly start: number;
  /**
  How many requests the window has.
  */
  count: number;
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
      if (window === undefined || time - window.start >= WINDOW_MS) {
        if (window === undefined && windows.size >= MAX_KEYS) {
          removeOldWindows(windows, time);
        }
        window = { start: time, count: 0 };
        windows.set(key, window);
      }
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

/**
 * Removes the windows that have ended, or the oldest one when none has, so
 * that the map never grows past its limit.
 * @param windows - The windows of the rate limit.
 * @param time - The time now, in milliseconds.
 */
function removeOldWindows(windows: Map<string, Window>, time: number): void {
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
