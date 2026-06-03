/**
 * Rate limiter for Wildberries Seller API.
 *
 * Rules:
 * - 300 requests per minute (token bucket)
 * - Minimum 200ms between requests
 * - HTTP 409 = penalty; wait for X-Ratelimit-Retry-After
 */
export class RateLimiter {
  private tokens: number;
  private readonly maxTokens: number;
  private readonly refillRate: number;
  private lastRefill: number;
  private lastRequest = 0;
  private readonly minInterval: number;

  constructor(maxTokensPerMinute = 300, minIntervalMs = 200) {
    this.maxTokens = maxTokensPerMinute;
    this.tokens = maxTokensPerMinute;
    this.refillRate = maxTokensPerMinute / 60_000;
    this.lastRefill = Date.now();
    this.minInterval = minIntervalMs;
  }

  private refill(): void {
    const now = Date.now();
    const elapsed = now - this.lastRefill;
    this.tokens = Math.min(this.maxTokens, this.tokens + elapsed * this.refillRate);
    this.lastRefill = now;
  }

  async acquire(): Promise<void> {
    this.refill();

    const now = Date.now();
    const timeSinceLast = now - this.lastRequest;
    if (timeSinceLast < this.minInterval) {
      await this.sleep(this.minInterval - timeSinceLast);
    }

    this.refill();
    if (this.tokens < 1) {
      const waitMs = Math.ceil((1 - this.tokens) / this.refillRate);
      await this.sleep(waitMs);
      this.refill();
    }

    this.tokens -= 1;
    this.lastRequest = Date.now();
  }

  handlePenalty(headers: Headers): number {
    const remaining = headers.get("x-ratelimit-remaining");
    const retryAfter = headers.get("x-ratelimit-retry-after");

    if (remaining !== null) {
      const rem = parseInt(remaining, 10);
      if (!isNaN(rem)) {
        this.tokens = Math.min(this.tokens, rem);
      }
    }

    let waitMs = 1000;
    if (retryAfter !== null) {
      const seconds = parseFloat(retryAfter);
      if (!isNaN(seconds)) {
        waitMs = Math.ceil(seconds * 1000);
      }
    }

    return waitMs;
  }

  applyPenalty(count = 5): void {
    this.tokens = Math.max(0, this.tokens - count);
  }

  get availableTokens(): number {
    this.refill();
    return this.tokens;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }
}
