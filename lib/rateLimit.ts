// Best-effort in-memory rate limiting, shared by the booking route and the
// admin login.
//
// It only protects a single instance: on serverless or multi-instance hosting,
// front the routes with a WAF / edge rate-limit, or a shared store.

/** A limiter that allows `limit` calls per key in any `windowMs`. */
export function limiter(limit: number, windowMs: number) {
  const hits = new Map<string, number[]>();
  /** True when this call goes over the limit. Every call counts. */
  return (key: string): boolean => {
    const now = Date.now();
    const recent = (hits.get(key) ?? []).filter((t) => now - t < windowMs);
    recent.push(now);
    hits.set(key, recent);
    if (hits.size > 5000) hits.clear(); // crude memory bound
    return recent.length > limit;
  };
}

/**
 * The visitor's address. Cloudflare sets cf-connecting-ip itself, so a client
 * cannot choose it the way it can prepend to x-forwarded-for.
 */
export function clientIp(req: Request): string {
  return (
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0].trim() ||
    req.headers.get("x-real-ip") ||
    "unknown"
  );
}
