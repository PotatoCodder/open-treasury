import type { NextRequest } from "next/server";

interface RateLimitEntry {
  timestamps: number[];
}

export interface RateLimitConfig {
  windowMs: number;
  maxRequests: number;
}

export interface RateLimitResult {
  allowed: boolean;
  headers: Record<string, string>;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

/**
 * Extracts the best-effort client IP from forwarded headers.
 */
export function getClientIp(request: NextRequest): string {
  const forwardedFor = request.headers.get("x-forwarded-for");
  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim() || "unknown";
  }

  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

/**
 * In-memory sliding-window rate limiter.
 * Replace the backing store with Redis/Upstash for multi-instance production deployments.
 */
export function checkRateLimit(
  key: string,
  config: RateLimitConfig,
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - config.windowMs;

  const entry = rateLimitStore.get(key) ?? { timestamps: [] };
  const recent = entry.timestamps.filter((ts) => ts > windowStart);

  const remaining = Math.max(0, config.maxRequests - recent.length - 1);
  const resetSeconds = Math.ceil((now + config.windowMs) / 1000);

  if (recent.length >= config.maxRequests) {
    const oldestInWindow = recent[0] ?? now;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((oldestInWindow + config.windowMs - now) / 1000),
    );

    rateLimitStore.set(key, { timestamps: recent });

    return {
      allowed: false,
      headers: {
        "X-RateLimit-Limit": String(config.maxRequests),
        "X-RateLimit-Remaining": "0",
        "X-RateLimit-Reset": String(resetSeconds),
        "Retry-After": String(retryAfterSeconds),
      },
    };
  }

  recent.push(now);
  rateLimitStore.set(key, { timestamps: recent });

  return {
    allowed: true,
    headers: {
      "X-RateLimit-Limit": String(config.maxRequests),
      "X-RateLimit-Remaining": String(remaining),
      "X-RateLimit-Reset": String(resetSeconds),
    },
  };
}
