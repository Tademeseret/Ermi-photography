/**
 * In-Memory Sliding-Window Rate Limiter
 * Protects against brute-force attacks on login and spam flooding on booking endpoints.
 */

interface RateLimitRecord {
  timestamps: number[];
}

const rateLimitStore = new Map<string, RateLimitRecord>();

// Periodic cleanup of stale entries every 5 minutes to prevent memory growth
if (typeof setInterval !== "undefined") {
  const timer = setInterval(() => {
    const now = Date.now();
    for (const [key, record] of rateLimitStore.entries()) {
      // Retain entries from the last 2 hours max
      record.timestamps = record.timestamps.filter((ts) => now - ts < 2 * 60 * 60 * 1000);
      if (record.timestamps.length === 0) {
        rateLimitStore.delete(key);
      }
    }
  }, 5 * 60 * 1000);

  // Allow Node.js processes to exit cleanly without keeping the event loop alive
  if (timer && typeof timer.unref === "function") {
    timer.unref();
  }
}

/**
 * Checks whether a given key has exceeded its allowed request limit within the time window.
 */
export function checkRateLimit(
  key: string,
  maxAttempts: number,
  windowMs: number
): {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
} {
  const now = Date.now();
  let record = rateLimitStore.get(key);

  if (!record) {
    record = { timestamps: [] };
    rateLimitStore.set(key, record);
  }

  // Filter timestamps within the sliding window
  record.timestamps = record.timestamps.filter((ts) => now - ts < windowMs);

  if (record.timestamps.length >= maxAttempts) {
    const oldest = record.timestamps[0];
    const retryAfterMs = oldest + windowMs - now;
    const retryAfterSeconds = Math.max(1, Math.ceil(retryAfterMs / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  record.timestamps.push(now);
  return {
    allowed: true,
    remaining: maxAttempts - record.timestamps.length,
    retryAfterSeconds: 0,
  };
}

/**
 * Resets the rate limit counter for a specific key (e.g. after successful login).
 */
export function resetRateLimit(key: string): void {
  rateLimitStore.delete(key);
}

/**
 * Extracts the client IP address from standard incoming request headers.
 */
export function getClientIp(req: Request): string {
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) {
    const ips = forwardedFor.split(",").map((ip) => ip.trim());
    if (ips[0]) return ips[0];
  }

  const realIp = req.headers.get("x-real-ip");
  if (realIp) return realIp.trim();

  const cfConnectingIp = req.headers.get("cf-connecting-ip");
  if (cfConnectingIp) return cfConnectingIp.trim();

  return "127.0.0.1";
}

/**
 * Login Rate Limiter: Max 5 failed attempts per 15 minutes per IP
 */
export function checkLoginRateLimit(ip: string) {
  return checkRateLimit(`login:${ip}`, 5, 15 * 60 * 1000);
}

export function resetLoginRateLimit(ip: string) {
  resetRateLimit(`login:${ip}`);
}

/**
 * Booking Rate Limiter: Max 10 bookings per 1 hour per IP
 */
export function checkBookingRateLimit(ip: string) {
  return checkRateLimit(`booking:${ip}`, 10, 60 * 60 * 1000);
}

/**
 * Password Reset Rate Limiter: Max 5 attempts per 15 minutes per IP
 */
export function checkResetPasswordRateLimit(ip: string) {
  return checkRateLimit(`reset-pin:${ip}`, 5, 15 * 60 * 1000);
}

export function resetResetPasswordRateLimit(ip: string) {
  resetRateLimit(`reset-pin:${ip}`);
}

