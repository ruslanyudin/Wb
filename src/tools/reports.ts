import { z } from "zod";
import { defineToolModule } from "./types.js";

export const reportsTools = defineToolModule({
  schemas: {
    get_orders_report: {
      description:
        "[Отчёты] Отчёт по заказам (Statistics API, предварительные данные, обновление каждые 30 мин)",
      schema: {
        dateFrom: z.string().describe("Дата последнего изменения (RFC3339 или YYYY-MM-DD)"),
        flag: z.number().int().min(0).max(1).optional().describe("0 — все, 1 — только новые"),
      },
    },

    get_realization_report_legacy: {
      description:
        "[Отчёты] Отчёт о продажах по реализации (Statistics API v5, устаревает 15.07.2026). Используйте get_realization_report из раздела Финансы",
      schema: {
        dateFrom: z.string().describe("Начало периода"),
        dateTo: z.string().describe("Конец периода"),
        limit: z.number().int().max(100000).optional().describe("Строк в ответе"),
        rrdid: z.number().int().optional().describe("Курсор пагинации (0 для первого запроса)"),
        period: z.enum(["daily", "weekly"]).optional().describe("daily или weekly"),
      },
    },

    create_paid_storage_report: {
      description: "[Отчёты] Создать отчёт о платном хранении (асинхронно, затем проверить статус)",
      schema: {
        dateFrom: z.string().describe("Начало периода (YYYY-MM-DD)"),
        dateTo: z.string().describe("Конец периода (YYYY-MM-DD)"),
      },
    },

    get_paid_storage_status: {
      description: "[Отчёты] Проверить статус генерации отчёта о платном хранении",
      schema: {
        taskId: z.string().describe("ID задачи из create_paid_storage_report"),
      },
    },

    download_paid_storage_report: {
      description: "[Отчёты] Скачать готовый отчёт о платном хранении",
      schema: {
        taskId: z.string().describe("ID задачи"),
      },
    },

    create_warehouse_remains_report: {
      description: "[Отчёты] Создать отчёт об остатках на складах WB (асинхронно)",
      schema: {
        groupByNm: z.boolean().optional().describe("Группировка по артикулам WB"),
        groupByBrand: z.boolean().optional().describe("Группировка по брендам"),
        groupBySubject: z.boolean().optional().describe("Группировка по предметам"),
        groupBySa: z.boolean().optional().describe("Группировка по артикулам продавца"),
        groupByBarcode: z.boolean().optional().describe("Группировка по баркодам"),
        groupBySize: z.boolean().optional().describe("Группировка по размерам"),
        locale: z.enum(["ru", "en", "zh"]).optional().describe("Язык полей ответа"),
      },
    },

    get_warehouse_remains_status: {
      description: "[Отчёты] Проверить статус отчёта об остатках на складах",
      schema: {
        taskId: z.string().describe("ID задачи"),
      },
    },

    download_warehouse_remains_report: {
      description: "[Отчёты] Скачать отчёт об остатках на складах WB",
      schema: {
        taskId: z.string().describe("ID задачи"),
      },
    },

    get_sales_funnel: {
      description:
        "[Отчёты] Воронка продаж — статистика карточек за период (требует подписку «Джем»)",
      schema: {
        selectedPeriod: z
          .object({
            start: z.string().describe("Начало периода (YYYY-MM-DD)"),
            end: z.string().describe("Конец периода"),
          })
          .describe("Текущий период"),
        pastPeriod: z
          .object({
            start: z.string().describe("Начало прошлого периода"),
            end: z.string().describe("Конец прошлого периода"),
          })
          .optional()
          .describe("Период для сравнения"),
        nmIds: z.array(z.number().int()).optional().describe("Фильтр по nmID (пусто = все)"),
        brandNames: z.array(z.string()).optional().describe("Фильтр по брендам"),
        subjectIds: z.array(z.number().int()).optional().describe("Фильтр по предметам"),
        limit: z.number().int().optional().describe("Количество карточек"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },

    get_deductions_report: {
      description: "[Отчёты] Удержания за подмены и неверные вложения",
      schema: {
        dateTo: z.string().describe("Конец периода"),
        dateFrom: z.string().optional().describe("Начало периода"),
        limit: z.number().int().max(1000).describe("Количество записей"),
        offset: z.number().int().optional().describe("Смещение"),
        sort: z.enum(["nmId", "dtBonus", "bonusSumm"]).optional().describe("Поле сортировки"),
        order: z.enum(["desc", "asc"]).optional().describe("Порядок сортировки"),
      },
    },
  },

  handlers: {
    get_orders_report: (client, args) =>
      client.get("statistics", "/api/v1/supplier/orders", {
        dateFrom: args.dateFrom as string,
        flag: args.flag as number | undefined,
      }),

    get_realization_report_legacy: (client, args) =>
      client.get("statistics", "/api/v5/supplier/reportDetailByPeriod", {
        dateFrom: args.dateFrom as string,
        dateTo: args.dateTo as string,
        limit: args.limit as number | undefined,
        rrdid: args.rrdid as number | undefined,
        period: args.period as string | undefined,
      }),

    create_paid_storage_report: (client, args) =>
      client.get("analytics", "/api/v1/paid_storage", {
        dateFrom: args.dateFrom as string,
        dateTo: args.dateTo as string,
      }),

    get_paid_storage_status: (client, args) => {
      const taskId = args.taskId as string;
      return client.get("analytics", `/api/v1/paid_storage/tasks/${taskId}/status`);
    },

    download_paid_storage_report: (client, args) => {
      const taskId = args.taskId as string;
      return client.get("analytics", `/api/v1/paid_storage/tasks/${taskId}/download`);
    },

    create_warehouse_remains_report: (client, args) =>
      client.get("analytics", "/api/v1/warehouse_remains", {
        groupByNm: args.groupByNm as boolean | undefined,
        groupByBrand: args.groupByBrand as boolean | undefined,
        groupBySubject: args.groupBySubject as boolean | undefined,
        groupBySa: args.groupBySa as boolean | undefined,
        groupByBarcode: args.groupByBarcode as boolean | undefined,
        groupBySize: args.groupBySize as boolean | undefined,
        locale: args.locale as string | undefined,
      }),

    get_warehouse_remains_status: (client, args) => {
      const taskId = args.taskId as string;
      return client.get("analytics", `/api/v1/warehouse_remains/tasks/${taskId}/status`);
    },

    download_warehouse_remains_report: (client, args) => {
      const taskId = args.taskId as string;
      return client.get("analytics", `/api/v1/warehouse_remains/tasks/${taskId}/download`);
    },

    get_sales_funnel: (client, args) =>
      client.post("analytics", "/api/analytics/v3/sales-funnel/products", {
        selectedPeriod: args.selectedPeriod,
        pastPeriod: args.pastPeriod,
        nmIds: args.nmIds ?? [],
        brandNames: args.brandNames ?? [],
        subjectIds: args.subjectIds ?? [],
        limit: args.limit,
        offset: args.offset,
      }),

    get_deductions_report: (client, args) =>
      client.get("analytics", "/api/analytics/v1/deductions", {
        dateFrom: args.dateFrom as string | undefined,
        dateTo: args.dateTo as string,
        limit: args.limit as number,
        offset: args.offset as number | undefined,
        sort: args.sort as string | undefined,
        order: args.order as string | undefined,
      }),
  },
});
