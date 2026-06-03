import { describe, expect, it } from "vitest";
import { API_HOSTS, resolveApiHost } from "../src/config.js";
import { WBClient } from "../src/client.js";

describe("WBClient", () => {
  it("resolves API hosts by category", () => {
    expect(resolveApiHost("content")).toBe("https://content-api.wildberries.ru");
    expect(resolveApiHost("marketplace")).toBe("https://marketplace-api.wildberries.ru");
    expect(Object.keys(API_HOSTS).length).toBeGreaterThan(5);
  });

  it("builds URLs with query parameters", async () => {
    const originalFetch = globalThis.fetch;
    let capturedUrl = "";

    globalThis.fetch = (async (input: RequestInfo | URL) => {
      capturedUrl = String(input);
      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }) as typeof fetch;

    try {
      const client = new WBClient({ token: "test-token", maxRetries: 0 });
      await client.get("statistics", "/api/v1/supplier/sales", {
        dateFrom: "2025-01-01",
        flag: 0,
      });

      expect(capturedUrl).toBe(
        "https://statistics-api.wildberries.ru/api/v1/supplier/sales?dateFrom=2025-01-01&flag=0",
      );
    } finally {
      globalThis.fetch = originalFetch;
    }
  });
});
