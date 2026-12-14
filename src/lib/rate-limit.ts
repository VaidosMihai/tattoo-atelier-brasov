interface RateEntry {
  timestamps: number[];
}

const buckets = new Map<string, RateEntry>();

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

function pruneStaleBuckets(now: number, windowMs: number) {
  if (buckets.size < 500) return;
  const cutoff = now - windowMs;
  for (const [k, entry] of buckets.entries()) {
    if (entry.timestamps.every((ts) => ts <= cutoff)) {
      buckets.delete(k);
    }
  }
}

export function checkRateLimit(
  key: string,
  maxRequests: number,
  windowMs: number,
  now = Date.now()
): RateLimitResult {
  pruneStaleBuckets(now, windowMs);
  const existing = buckets.get(key) ?? { timestamps: [] };
  const windowStart = now - windowMs;
  const fresh = existing.timestamps.filter((ts) => ts > windowStart);

  if (fresh.length >= maxRequests) {
    const oldest = fresh[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldest + windowMs - now) / 1000)
    );
    buckets.set(key, { timestamps: fresh });
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  fresh.push(now);
  buckets.set(key, { timestamps: fresh });
  return {
    allowed: true,
    remaining: Math.max(0, maxRequests - fresh.length),
    retryAfterSeconds: 0,
  };
}

export function resetRateLimitStore() {
  buckets.clear();
}

export function getClientIp(headers: Headers): string {
  if (process.env.VERCEL === "1") {
    const vercelIp = headers.get("x-vercel-forwarded-for");
    if (vercelIp) {
      return vercelIp.split(",")[0]?.trim() || "unknown";
    }
  }
  if (process.env.TRUST_PROXY === "true") {
    const forwarded = headers.get("x-forwarded-for");
    if (forwarded) {
      return forwarded.split(",")[0]?.trim() || "unknown";
    }
  }
  return headers.get("x-real-ip") || "local";
}
