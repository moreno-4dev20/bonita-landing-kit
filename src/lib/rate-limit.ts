export interface RateLimitResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly resetAt: number;
}

export interface RateLimitOptions {
  readonly maxRequests?: number;
  readonly windowMs?: number;
  readonly now?: number;
}

interface RateLimitRecord {
  count: number;
  resetAt: number;
}

const DEFAULT_MAX_REQUESTS = 5;
const DEFAULT_WINDOW_MS = 10 * 60 * 1000;
const MAX_STORE_ENTRIES = 1000;

const rateLimitStore = new Map<string, RateLimitRecord>();

function pruneExpiredEntries(now: number): void {
  if (rateLimitStore.size < MAX_STORE_ENTRIES) {
    return;
  }
  for (const [key, record] of rateLimitStore.entries()) {
    if (now > record.resetAt) {
      rateLimitStore.delete(key);
    }
  }
}

export function getClientIp(headers: Pick<Headers, 'get'>): string {
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    const firstIp = forwarded.split(',')[0]?.trim();
    if (firstIp) {
      return firstIp;
    }
  }
  return headers.get('x-real-ip')?.trim() || '127.0.0.1';
}

export function checkRateLimit(key: string, options: RateLimitOptions = {}): RateLimitResult {
  const maxRequests = options.maxRequests ?? DEFAULT_MAX_REQUESTS;
  const windowMs = options.windowMs ?? DEFAULT_WINDOW_MS;
  const now = options.now ?? Date.now();

  pruneExpiredEntries(now);

  const record = rateLimitStore.get(key);
  if (!record || now > record.resetAt) {
    const resetAt = now + windowMs;
    rateLimitStore.set(key, { count: 1, resetAt });
    return { allowed: true, remaining: Math.max(0, maxRequests - 1), resetAt };
  }

  if (record.count >= maxRequests) {
    return { allowed: false, remaining: 0, resetAt: record.resetAt };
  }

  record.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - record.count),
    resetAt: record.resetAt,
  };
}

export function resetRateLimitStore(): void {
  rateLimitStore.clear();
}
