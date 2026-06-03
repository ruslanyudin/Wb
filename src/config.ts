/**
 * Wildberries Seller API host mapping.
 * @see https://dev.wildberries.ru/en/docs/openapi/api-information
 */
export const API_HOSTS = {
  common: "https://common-api.wildberries.ru",
  content: "https://content-api.wildberries.ru",
  marketplace: "https://marketplace-api.wildberries.ru",
  statistics: "https://statistics-api.wildberries.ru",
  prices: "https://discounts-prices-api.wildberries.ru",
  feedbacks: "https://feedbacks-api.wildberries.ru",
  supplies: "https://supplies-api.wildberries.ru",
  analytics: "https://seller-analytics-api.wildberries.ru",
  advert: "https://advert-api.wildberries.ru",
  finance: "https://finance-api.wildberries.ru",
  returns: "https://returns-api.wildberries.ru",
  documents: "https://documents-api.wildberries.ru",
} as const;

export type ApiCategory = keyof typeof API_HOSTS;

export const API_CATEGORIES = Object.keys(API_HOSTS) as ApiCategory[];

export function resolveApiHost(category: ApiCategory): string {
  return API_HOSTS[category];
}

export function getTokenFromEnv(): string | undefined {
  return process.env.WB_API_TOKEN ?? process.env.WB_TOKEN;
}
