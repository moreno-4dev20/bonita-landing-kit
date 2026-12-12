import { describe, it, expect, beforeEach } from 'vitest';
import { checkRateLimit, getClientIp, resetRateLimitStore } from '@/lib/rate-limit';

describe('rate-limit', () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it('allows up to maxRequests within window and blocks subsequent requests', () => {
    const now = 1_000_000;
    for (let i = 0; i < 5; i++) {
      const result = checkRateLimit('203.0.113.10', { maxRequests: 5, windowMs: 600_000, now });
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4 - i);
    }

    const blocked = checkRateLimit('203.0.113.10', { maxRequests: 5, windowMs: 600_000, now });
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);

    const afterWindow = checkRateLimit('203.0.113.10', {
      maxRequests: 5,
      windowMs: 600_000,
      now: now + 600_001,
    });
    expect(afterWindow.allowed).toBe(true);
    expect(afterWindow.remaining).toBe(4);
  });

  it('extracts client IP from x-forwarded-for or x-real-ip', () => {
    expect(getClientIp(new Headers({ 'x-forwarded-for': '198.51.100.1, 10.0.0.1' }))).toBe(
      '198.51.100.1'
    );
    expect(getClientIp(new Headers({ 'x-real-ip': '198.51.100.2' }))).toBe('198.51.100.2');
    expect(getClientIp(new Headers())).toBe('127.0.0.1');
  });
});
