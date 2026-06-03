import { type ApiCategory, resolveApiHost } from "./config.js";
import { RateLimiter } from "./rate-limiter.js";

export interface WBClientOptions {
  token: string;
  maxRetries?: number;
}

export interface WBRequestOptions {
  category: ApiCategory;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  path: string;
  body?: unknown;
  query?: Record<string, string | number | boolean | undefined>;
}

export class WBClient {
  private readonly token: string;
  private readonly limiter: RateLimiter;
  private readonly maxRetries: number;

  constructor(options: WBClientOptions) {
    this.token = options.token;
    this.limiter = new RateLimiter();
    this.maxRetries = options.maxRetries ?? 3;
  }

  private headers(): Record<string, string> {
    const auth = this.token.startsWith("Bearer ") ? this.token : `Bearer ${this.token}`;
    return {
      Authorization: auth,
      "Content-Type": "application/json",
    };
  }

  private buildUrl(category: ApiCategory, path: string, query?: WBRequestOptions["query"]): string {
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    let url = `${resolveApiHost(category)}${normalizedPath}`;

    if (query) {
      const params = new URLSearchParams();
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined) {
          params.set(key, String(value));
        }
      }
      const qs = params.toString();
      if (qs) {
        url += `?${qs}`;
      }
    }

    return url;
  }

  async request<T = unknown>(options: WBRequestOptions): Promise<T> {
    const { category, method, path, body, query } = options;
    const url = this.buildUrl(category, path, query);
    let lastError: Error | undefined;

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.limiter.acquire();

      const init: RequestInit = {
        method,
        headers: this.headers(),
      };

      if (body !== undefined) {
        init.body = JSON.stringify(body);
      }

      const response = await fetch(url, init);

      if (response.status === 409) {
        this.limiter.applyPenalty(5);
        const waitMs = this.limiter.handlePenalty(response.headers);
        if (attempt < this.maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, waitMs));
          continue;
        }
      }

      if (!response.ok) {
        const text = await response.text().catch(() => "");
        lastError = new Error(`WB API ${method} ${url} returned ${response.status}: ${text}`);
        if (response.status >= 500 && attempt < this.maxRetries) {
          await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
          continue;
        }
        throw lastError;
      }

      if (response.status === 204) {
        return undefined as T;
      }

      const contentType = response.headers.get("content-type") ?? "";
      if (contentType.includes("application/json")) {
        return (await response.json()) as T;
      }

      const text = await response.text();
      return text as T;
    }

    throw lastError ?? new Error(`WB API ${method} ${path} failed after ${this.maxRetries} retries`);
  }

  get<T = unknown>(
    category: ApiCategory,
    path: string,
    query?: WBRequestOptions["query"],
  ): Promise<T> {
    return this.request<T>({ category, method: "GET", path, query });
  }

  post<T = unknown>(category: ApiCategory, path: string, body?: unknown): Promise<T> {
    return this.request<T>({ category, method: "POST", path, body });
  }

  put<T = unknown>(category: ApiCategory, path: string, body?: unknown): Promise<T> {
    return this.request<T>({ category, method: "PUT", path, body });
  }

  patch<T = unknown>(category: ApiCategory, path: string, body?: unknown): Promise<T> {
    return this.request<T>({ category, method: "PATCH", path, body });
  }

  delete<T = unknown>(category: ApiCategory, path: string, body?: unknown): Promise<T> {
    return this.request<T>({ category, method: "DELETE", path, body });
  }
}
