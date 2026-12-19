import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildPublicCacheHeaders,
  createSlidingWindowLimiter,
  createUpstreamCircuitBreaker,
} from "./rate-limit.ts";

describe("rate-limit & upstream circuit breaker (lib/api/rate-limit)", () => {
  it("enforces sliding window per bucket and expires old entries", () => {
    const limiter = createSlidingWindowLimiter({
      maxRequests: 2,
      windowMs: 1000,
    });
    assert.equal(limiter.check("room-a", 100).allowed, true);
    assert.equal(limiter.check("room-a", 200).allowed, true);
    const blocked = limiter.check("room-a", 300);
    assert.equal(blocked.allowed, false);
    assert.equal(blocked.remaining, 0);
    assert.equal(blocked.retryAfterSec, 1);
    assert.equal(limiter.check("room-b", 300).allowed, true);
    assert.equal(limiter.check("room-a", 1200).allowed, true);
  });

  it("evicts oldest bucket when maxBuckets is reached", () => {
    const limiter = createSlidingWindowLimiter({
      maxRequests: 5,
      windowMs: 10_000,
      maxBuckets: 2,
    });
    limiter.check("a", 1);
    limiter.check("b", 2);
    limiter.check("c", 3);
    assert.equal(limiter.size(), 2);
  });

  it("transitions circuit breaker closed -> open -> half-open -> closed", () => {
    const cb = createUpstreamCircuitBreaker({
      failureThreshold: 2,
      cooldownMs: 5000,
    });
    assert.equal(cb.getState(0), "closed");
    cb.recordFailure(100);
    assert.equal(cb.getState(100), "closed");
    cb.recordFailure(200);
    assert.equal(cb.getState(200), "open");
    assert.equal(cb.canRequest(3000), false);
    assert.equal(cb.canRequest(5200), true);
    assert.equal(cb.getState(5200), "half-open");
    cb.recordSuccess();
    assert.equal(cb.getState(5300), "closed");
  });

  it("formats Cache-Control headers for CDN caching", () => {
    assert.deepEqual(buildPublicCacheHeaders(300, 900), {
      "Cache-Control": "public, s-maxage=300, stale-while-revalidate=900",
    });
  });
});
