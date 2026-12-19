/**
 * Proteção de cotas, rate-limit anônimo em memória e circuit-breaker para APIs externas.
 * Nunca armazena endereços IP em texto puro ou dados pessoais.
 */

export interface SlidingWindowOptions {
  maxRequests: number;
  windowMs: number;
  maxBuckets?: number;
}

export interface RateLimitDecision {
  allowed: boolean;
  remaining: number;
  retryAfterSec: number;
}

export function createSlidingWindowLimiter(options: SlidingWindowOptions) {
  const maxBuckets = options.maxBuckets ?? 500;
  const buckets = new Map<string, number[]>();

  const evictIfNeeded = () => {
    while (buckets.size >= maxBuckets) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey === undefined) break;
      buckets.delete(oldestKey);
    }
  };

  return {
    check(bucketKey: string, nowMs = Date.now()): RateLimitDecision {
      const key = bucketKey.slice(0, 64) || "default";
      const cutoff = nowMs - options.windowMs;
      let list = buckets.get(key);
      if (!list) {
        evictIfNeeded();
        list = [];
      } else {
        // Move para o fim para manter LRU simples
        buckets.delete(key);
      }

      const active = list.filter((ts) => ts > cutoff);
      if (active.length >= options.maxRequests) {
        buckets.set(key, active);
        const retryMs = Math.max(0, active[0] + options.windowMs - nowMs);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSec: Math.max(1, Math.ceil(retryMs / 1000)),
        };
      }

      active.push(nowMs);
      buckets.set(key, active);
      return {
        allowed: true,
        remaining: Math.max(0, options.maxRequests - active.length),
        retryAfterSec: 0,
      };
    },
    size(): number {
      return buckets.size;
    },
    reset(): void {
      buckets.clear();
    },
  };
}

export type CircuitState = "closed" | "open" | "half-open";

export interface CircuitBreakerOptions {
  failureThreshold: number;
  cooldownMs: number;
}

/**
 * Circuit-breaker para APIs externas (NASA APOD, DONKI, Launch Library 2):
 * evita martelar serviços fora do ar durante o cooldown.
 */
export function createUpstreamCircuitBreaker(options: CircuitBreakerOptions) {
  let state: CircuitState = "closed";
  let consecutiveFailures = 0;
  let openedAtMs = 0;

  return {
    canRequest(nowMs = Date.now()): boolean {
      if (state === "closed") return true;
      if (state === "open") {
        if (nowMs - openedAtMs >= options.cooldownMs) {
          state = "half-open";
          return true;
        }
        return false;
      }
      return true;
    },
    recordSuccess(): void {
      consecutiveFailures = 0;
      state = "closed";
      openedAtMs = 0;
    },
    recordFailure(nowMs = Date.now()): void {
      consecutiveFailures += 1;
      if (
        state === "half-open" ||
        consecutiveFailures >= options.failureThreshold
      ) {
        state = "open";
        openedAtMs = nowMs;
      }
    },
    getState(nowMs = Date.now()): CircuitState {
      if (state === "open" && nowMs - openedAtMs >= options.cooldownMs) {
        return "half-open";
      }
      return state;
    },
  };
}

export function buildPublicCacheHeaders(
  sMaxAgeSec: number,
  staleWhileRevalidateSec: number
): Record<string, string> {
  const sMax = Math.max(0, Math.round(sMaxAgeSec));
  const swr = Math.max(0, Math.round(staleWhileRevalidateSec));
  return {
    "Cache-Control": `public, s-maxage=${sMax}, stale-while-revalidate=${swr}`,
  };
}
