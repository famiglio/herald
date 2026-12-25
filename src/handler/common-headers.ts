/**
 * @file The headers that every answer has.
 */

/**
The headers of every answer: nothing in a cache, nothing guessed by a browser.
*/
export const COMMON_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
};
