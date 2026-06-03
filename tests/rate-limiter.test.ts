import { describe, expect, it } from "vitest";
import { RateLimiter } from "../src/rate-limiter.js";

describe("RateLimiter", () => {
  it("starts with full token bucket", () => {
    const limiter = new RateLimiter(300, 200);
    expect(limiter.availableTokens).toBe(300);
  });

  it("deducts tokens on acquire", async () => {
    const limiter = new RateLimiter(300, 0);
    await limiter.acquire();
    expect(limiter.availableTokens).toBeLessThan(300);
  });

  it("parses 409 penalty headers", () => {
    const limiter = new RateLimiter();
    const headers = new Headers({
      "x-ratelimit-remaining": "10",
      "x-ratelimit-retry-after": "2",
    });

    const waitMs = limiter.handlePenalty(headers);
    expect(waitMs).toBe(2000);
    expect(Math.floor(limiter.availableTokens)).toBeLessThanOrEqual(10);
  });
});
