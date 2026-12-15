import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { rateLimit, resetRateLimits } from '../middlewares/rateLimit.js';

function createResponse() {
  const response = { status: vi.fn(), json: vi.fn(), set: vi.fn() };
  response.status.mockReturnValue(response);
  response.json.mockReturnValue(response);
  return response;
}

const request = (email = 'qa@example.com') => ({
  method: 'POST',
  baseUrl: '/api/user',
  path: '/login',
  ip: '203.0.113.7',
  body: { email },
});

describe('rateLimit', () => {
  beforeEach(() => {
    resetRateLimits();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    resetRateLimits();
  });

  // Regression: login and OTP endpoints had no throttling at all, so a 6 digit
  // code could be brute forced in minutes.
  it('blocks requests over the limit', () => {
    const limiter = rateLimit({ windowMs: 60_000, max: 2 });

    expect(limiter(request(), createResponse(), vi.fn())).toBeUndefined();

    const second = createResponse();
    limiter(request(), second, vi.fn());
    expect(second.status).not.toHaveBeenCalled();

    const third = createResponse();
    const next = vi.fn();
    limiter(request(), third, next);

    expect(third.status).toHaveBeenCalledWith(429);
    expect(third.set).toHaveBeenCalledWith('Retry-After', expect.any(String));
    expect(next).not.toHaveBeenCalled();
  });

  it('allows traffic again once the window has passed', () => {
    const limiter = rateLimit({ windowMs: 1_000, max: 1 });

    limiter(request(), createResponse(), vi.fn());
    expect(createResponse().status).not.toHaveBeenCalled();

    const blocked = createResponse();
    limiter(request(), blocked, vi.fn());
    expect(blocked.status).toHaveBeenCalledWith(429);

    vi.advanceTimersByTime(1_500);

    const next = vi.fn();
    const allowed = createResponse();
    limiter(request(), allowed, next);
    expect(next).toHaveBeenCalledOnce();
    expect(allowed.status).not.toHaveBeenCalled();
  });

  it('buckets per email so one account cannot lock out a shared network', () => {
    const limiter = rateLimit({ windowMs: 60_000, max: 1, byEmail: true });

    limiter(request('a@example.com'), createResponse(), vi.fn());

    const next = vi.fn();
    limiter(request('b@example.com'), createResponse(), next);
    expect(next).toHaveBeenCalledOnce();
  });
});
