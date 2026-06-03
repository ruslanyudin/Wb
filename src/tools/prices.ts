import { z } from "zod";
import { defineToolModule } from "./types.js";

export const pricesTools = defineToolModule({
  schemas: {
    get_prices: {
      description: "[Цены] Получить список товаров с ценами и скидками (пагинация)",
      schema: {
        limit: z.number().int().max(1000).optional().describe("Количество товаров"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },

    get_prices_by_nm: {
      description: "[Цены] Получить цены и скидки по списку артикулов WB (nmID)",
      schema: {
        nmList: z.array(z.number().int()).min(1).max(1000).describe("Список nmID"),
      },
    },

    get_prices_by_size: {
      description: "[Цены] Получить цены по размерам для артикула WB",
      schema: {
        nmID: z.number().int().describe("Артикул WB (nmID)"),
        limit: z.number().int().optional().describe("Количество размеров"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },

    update_club_discount: {
      description: "[Цены] Установить скидки WB Клуба для товаров",
      schema: {
        data: z
          .array(
            z.object({
              nmID: z.number().int().describe("Артикул WB"),
              clubDiscount: z.number().int().min(0).max(100).describe("Скидка WB Клуба, %"),
            }),
          )
          .min(1)
          .describe("Список скидок"),
      },
    },

    update_size_prices: {
      description:
        "[Цены] Установить цены для размеров товара. Цены в копейках (рубли * 100)",
      schema: {
        data: z
          .array(
            z.object({
              nmID: z.number().int().describe("Артикул WB"),
              sizeID: z.number().int().describe("ID размера"),
              price: z.number().int().describe("Цена в копейках"),
            }),
          )
          .min(1)
          .describe("Цены по размерам"),
      },
    },

    get_price_upload_status: {
      description: "[Цены] Статус обработанных загрузок цен и скидок",
      schema: {
        uploadID: z.number().int().optional().describe("ID загрузки (если не указан — список задач)"),
        limit: z.number().int().optional().describe("Количество записей"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },

    get_price_buffer_status: {
      description:
        "[Цены] Статус необработанных загрузок (скидки в календаре акций, ещё не применённые)",
      schema: {
        uploadID: z.number().int().optional().describe("ID загрузки"),
        limit: z.number().int().optional().describe("Количество записей"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },

    get_quarantine_products: {
      description: "[Цены] Товары в карантине (цена сильно ниже рыночной)",
      schema: {
        limit: z.number().int().optional().describe("Количество товаров"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },
  },

  handlers: {
    get_prices: (client, args) =>
      client.get("prices", "/api/v2/list/goods/filter", {
        limit: args.limit as number | undefined,
        offset: args.offset as number | undefined,
      }),

    get_prices_by_nm: (client, args) =>
      client.post("prices", "/api/v2/list/goods/filter", { nmList: args.nmList }),

    get_prices_by_size: (client, args) =>
      client.get("prices", "/api/v2/list/goods/size/nm", {
        nmID: args.nmID as number,
        limit: args.limit as number | undefined,
        offset: args.offset as number | undefined,
      }),

    update_club_discount: (client, args) =>
      client.post("prices", "/api/v2/upload/task/club-discount", { data: args.data }),

    update_size_prices: (client, args) =>
      client.post("prices", "/api/v2/upload/task/size", { data: args.data }),

    get_price_upload_status: (client, args) => {
      if (args.uploadID !== undefined) {
        return client.get("prices", "/api/v2/history/goods/task", {
          uploadID: args.uploadID as number,
          limit: args.limit as number | undefined,
          offset: args.offset as number | undefined,
        });
      }
      return client.get("prices", "/api/v2/history/tasks", {
        limit: args.limit as number | undefined,
        offset: args.offset as number | undefined,
      });
    },

    get_price_buffer_status: (client, args) => {
      if (args.uploadID !== undefined) {
        return client.get("prices", "/api/v2/buffer/goods/task", {
          uploadID: args.uploadID as number,
          limit: args.limit as number | undefined,
          offset: args.offset as number | undefined,
        });
      }
      return client.get("prices", "/api/v2/buffer/tasks", {
        limit: args.limit as number | undefined,
        offset: args.offset as number | undefined,
      });
    },

    get_quarantine_products: (client, args) =>
      client.get("prices", "/api/v2/quarantine/goods", {
        limit: args.limit as number | undefined,
        offset: args.offset as number | undefined,
      }),
  },
});
