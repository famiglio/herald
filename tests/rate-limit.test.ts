/**
 * @file Tests of the rate limit, with a fake clock.
 */

import { describe, expect, it } from 'vitest';

import { createRateLimiter } from '../src/rate-limit/create-rate-limiter.ts';

/**
 * Creates a fake clock that starts at zero.
 * @returns The clock, and a function that moves it forward.
 */
function fakeClock(): { now: () => number; advance: (ms: number) => void } {
  let time = 0;
  return {
    now: () => time,
    advance: (ms) => {
      time += ms;
    },
  };
}

describe('createRateLimiter', () => {
  it('allows the limit, then refuses with the seconds left in the window', () => {
    const clock = fakeClock();
    const limiter = createRateLimiter(2, clock.now);

    expect(limiter.take('222')).toEqual({ allowed: true });
    expect(limiter.take('222')).toEqual({ allowed: true });
    clock.advance(15_000);
    expect(limiter.take('222')).toEqual({
      allowed: false,
      retryAfterSeconds: 45,
    });
  });

  it('counts each repository alone', () => {
    const limiter = createRateLimiter(1, fakeClock().now);

    expect(limiter.take('222')).toEqual({ allowed: true });
    expect(limiter.take('333')).toEqual({ allowed: true });
    expect(limiter.take('222').allowed).toBe(false);
  });

  it('allows again when the minute is over', () => {
    const clock = fakeClock();
    const limiter = createRateLimiter(1, clock.now);

    limiter.take('222');
    clock.advance(60_000);
    expect(limiter.take('222')).toEqual({ allowed: true });
  });

  it('keeps working when it counts more repositories than its limit', () => {
    const clock = fakeClock();
    const limiter = createRateLimiter(1, clock.now);

    for (let index = 0; index < 10_001; index += 1) {
      limiter.take(String(index));
    }
    expect(limiter.take('new').allowed).toBe(true);
    clock.advance(60_000);
    expect(limiter.take('another').allowed).toBe(true);
  });
});
