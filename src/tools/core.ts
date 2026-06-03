import { z } from "zod";
import { API_CATEGORIES } from "../config.js";
import { defineToolModule } from "./types.js";

const apiCategorySchema = z.enum(API_CATEGORIES as [string, ...string[]]);

export const coreTools = defineToolModule({
  schemas: {
    ping: {
      description: "Check Wildberries API connectivity for a specific category",
      schema: {
        category: apiCategorySchema
          .default("common")
          .describe("API category to ping (common, content, marketplace, statistics, etc.)"),
      },
    },

    seller_info: {
      description: "Get seller account information",
      schema: {},
    },

    list_products: {
      description: "List seller product cards with pagination",
      schema: {
        limit: z.number().int().min(1).max(100).optional().describe("Number of cards (max 100)"),
        cursor: z.string().optional().describe("Pagination cursor (updatedAt from previous response)"),
        textSearch: z.string().optional().describe("Search filter by text"),
      },
    },

    get_product: {
      description: "Get detailed product card info by nomenclature IDs",
      schema: {
        nmIDs: z.array(z.number().int()).min(1).max(100).describe("Nomenclature IDs (max 100)"),
      },
    },

    update_prices: {
      description:
        "[Цены] Обновить цены и скидки. Цены в копейках (рубли * 100), например 1500 ₽ = 150000",
      schema: {
        prices: z
          .array(
            z.object({
              nmID: z.number().int().describe("Nomenclature ID"),
              price: z.number().int().describe("Price in kopecks"),
              discount: z.number().int().optional().describe("Discount percentage"),
            }),
          )
          .min(1)
          .describe("Price updates"),
      },
    },

    get_stocks: {
      description: "Get stock levels at a warehouse",
      schema: {
        warehouseId: z.number().int().describe("Warehouse ID"),
        skus: z
          .array(z.string())
          .optional()
          .describe("Barcodes/SKUs to check (empty = all stocks for warehouse)"),
      },
    },

    update_stocks: {
      description: "Update stock quantities at a warehouse",
      schema: {
        warehouseId: z.number().int().describe("Warehouse ID"),
        stocks: z
          .array(
            z.object({
              sku: z.string().describe("Barcode/SKU"),
              amount: z.number().int().min(0).describe("Stock quantity"),
            }),
          )
          .min(1)
          .describe("Stock updates"),
      },
    },

    get_orders: {
      description: "Get FBS orders with optional date filters (Marketplace API)",
      schema: {
        limit: z.number().int().min(1).max(1000).optional().describe("Number of orders"),
        next: z.number().int().optional().describe("Pagination cursor"),
        dateFrom: z.string().optional().describe("Date from (RFC3339)"),
        dateTo: z.string().optional().describe("Date to (RFC3339)"),
      },
    },

    get_new_orders: {
      description: "Get new unprocessed FBS orders",
      schema: {},
    },

    get_sales: {
      description: "[Отчёты] Продажи и возвраты (Statistics API, предварительные данные)",
      schema: {
        dateFrom: z.string().describe("Date from (RFC3339 or YYYY-MM-DD)"),
        dateTo: z.string().optional().describe("Date to"),
        flag: z
          .number()
          .int()
          .min(0)
          .max(1)
          .optional()
          .describe("0 = all, 1 = only new since last request"),
      },
    },

    get_statistics: {
      description:
        "[Отчёты] Детализированная статистика продаж (Statistics API v1, устаревает). Рекомендуется get_realization_report",
      schema: {
        dateFrom: z.string().describe("Start date"),
        dateTo: z.string().describe("End date"),
        limit: z.number().int().optional().describe("Records per page"),
        rrdid: z.number().int().optional().describe("Pagination cursor (last rrd_id)"),
      },
    },

    get_warehouses: {
      description: "Get list of seller warehouses",
      schema: {},
    },

    get_supplies: {
      description: "Get FBS supplies (deliveries) list",
      schema: {
        limit: z.number().int().optional().describe("Number of supplies"),
        next: z.number().int().optional().describe("Pagination cursor"),
      },
    },

    create_supply: {
      description: "Create a new FBS supply (delivery)",
      schema: {
        name: z.string().min(1).describe("Supply name"),
      },
    },

    get_feedbacks: {
      description: "Get product reviews/feedbacks",
      schema: {
        isAnswered: z.boolean().optional().describe("Filter by answered status"),
        take: z.number().int().optional().describe("Number of feedbacks"),
        skip: z.number().int().optional().describe("Skip count"),
        order: z.enum(["dateAsc", "dateDesc"]).optional().describe("Sort order"),
      },
    },

    reply_feedback: {
      description: "Reply to a customer review",
      schema: {
        id: z.string().describe("Feedback ID"),
        text: z.string().min(1).describe("Reply text"),
      },
    },

    wb_request: {
      description:
        "Generic Wildberries API request. Categories: common, content, marketplace, statistics, prices, feedbacks, supplies, analytics, advert, finance, returns, documents",
      schema: {
        category: apiCategorySchema.describe("API category / host"),
        method: z.enum(["GET", "POST", "PUT", "PATCH", "DELETE"]).describe("HTTP method"),
        path: z.string().describe("API path, e.g. /api/v3/orders"),
        body: z.record(z.unknown()).optional().describe("JSON request body"),
        query: z
          .record(z.union([z.string(), z.number(), z.boolean()]))
          .optional()
          .describe("Query parameters"),
      },
    },
  },

  handlers: {
    ping: (client, args) => client.get(args.category as never, "/ping"),

    seller_info: (client) => client.get("common", "/api/v1/seller-info"),

    list_products: (client, args) => {
      const body: Record<string, unknown> = {
        settings: {
          cursor: { limit: (args.limit as number | undefined) ?? 100 },
          filter: { withPhoto: -1 },
        },
      };
      if (args.cursor) {
        (body.settings as Record<string, unknown>).cursor = {
          limit: (args.limit as number | undefined) ?? 100,
          updatedAt: args.cursor,
        };
      }
      if (args.textSearch) {
        (body.settings as Record<string, unknown>).filter = {
          withPhoto: -1,
          textSearch: args.textSearch,
        };
      }
      return client.post("content", "/content/v2/get/cards/list", body);
    },

    get_product: (client, args) =>
      client.post("content", "/content/v2/get/cards/detail", { nmIDs: args.nmIDs }),

    update_prices: (client, args) =>
      client.post("prices", "/api/v2/upload/task", { data: args.prices }),

    get_stocks: (client, args) => {
      const warehouseId = args.warehouseId as number;
      const skus = (args.skus as string[] | undefined) ?? [];
      return client.post("marketplace", `/api/v3/stocks/${warehouseId}`, { skus });
    },

    update_stocks: (client, args) => {
      const warehouseId = args.warehouseId as number;
      return client.put("marketplace", `/api/v3/stocks/${warehouseId}`, { stocks: args.stocks });
    },

    get_orders: (client, args) =>
      client.get("marketplace", "/api/v3/orders", {
        limit: args.limit as number | undefined,
        next: args.next as number | undefined,
        dateFrom: args.dateFrom as string | undefined,
        dateTo: args.dateTo as string | undefined,
      }),

    get_new_orders: (client) => client.get("marketplace", "/api/v3/orders/new"),

    get_sales: (client, args) =>
      client.get("statistics", "/api/v1/supplier/sales", {
        dateFrom: args.dateFrom as string,
        dateTo: args.dateTo as string | undefined,
        flag: args.flag as number | undefined,
      }),

    get_statistics: (client, args) =>
      client.get("statistics", "/api/v5/supplier/reportDetailByPeriod", {
        dateFrom: args.dateFrom as string,
        dateTo: args.dateTo as string,
        limit: args.limit as number | undefined,
        rrdid: args.rrdid as number | undefined,
      }),

    get_warehouses: (client) => client.get("marketplace", "/api/v3/warehouses"),

    get_supplies: (client, args) =>
      client.get("marketplace", "/api/v3/supplies", {
        limit: args.limit as number | undefined,
        next: args.next as number | undefined,
      }),

    create_supply: (client, args) =>
      client.post("marketplace", "/api/v3/supplies", { name: args.name }),

    get_feedbacks: (client, args) =>
      client.get("feedbacks", "/api/v1/feedbacks", {
        isAnswered: args.isAnswered as boolean | undefined,
        take: args.take as number | undefined,
        skip: args.skip as number | undefined,
        order: args.order as string | undefined,
      }),

    reply_feedback: (client, args) =>
      client.patch("feedbacks", "/api/v1/feedbacks", {
        id: args.id,
        text: args.text,
      }),

    wb_request: (client, args) =>
      client.request({
        category: args.category as never,
        method: args.method as "GET" | "POST" | "PUT" | "PATCH" | "DELETE",
        path: args.path as string,
        body: args.body,
        query: args.query as Record<string, string | number | boolean | undefined> | undefined,
      }),
  },
});
