import { z } from "zod";
import { defineToolModule } from "./types.js";

const periodSchema = z.enum(["daily", "weekly"]).optional();

export const financeTools = defineToolModule({
  schemas: {
    get_balance: {
      description: "[Финансы] Получить баланс продавца (текущий баланс, сумма к выводу)",
      schema: {},
    },

    list_sales_reports: {
      description:
        "[Финансы] Список отчётов реализации за период (данные с 01.01.2025). Токен категории «Финансы»",
      schema: {
        dateFrom: z.string().describe("Начало периода (YYYY-MM-DD или RFC3339)"),
        dateTo: z.string().describe("Конец периода"),
        limit: z.number().int().max(1000).optional().describe("Количество отчётов (макс. 1000)"),
        offset: z.number().int().optional().describe("Смещение для пагинации"),
        period: periodSchema.describe("daily — ежедневные, weekly — еженедельные"),
      },
    },

    get_realization_report: {
      description:
        "[Финансы] Детализация отчёта реализации за период (новый Finance API). Токен категории «Финансы»",
      schema: {
        dateFrom: z.string().describe("Начало периода"),
        dateTo: z.string().describe("Конец периода"),
        limit: z.number().int().max(100000).optional().describe("Строк в ответе (макс. 100000)"),
        rrdId: z.number().int().optional().describe("Курсор пагинации (0 для первого запроса)"),
        period: periodSchema.describe("daily или weekly"),
        fields: z.array(z.string()).optional().describe("Список полей для выборочной выгрузки"),
      },
    },

    get_realization_report_by_id: {
      description: "[Финансы] Детализация отчёта реализации по ID отчёта",
      schema: {
        reportId: z.number().int().describe("ID отчёта из list_sales_reports"),
        limit: z.number().int().max(100000).optional().describe("Строк в ответе"),
        rrdId: z.number().int().optional().describe("Курсор пагинации"),
        fields: z.array(z.string()).optional().describe("Список полей"),
      },
    },

    list_acquiring_reports: {
      description: "[Финансы] Список отчётов об издержках на приём платежей",
      schema: {
        dateFrom: z.string().describe("Начало периода"),
        dateTo: z.string().describe("Конец периода"),
        limit: z.number().int().max(1000).optional().describe("Количество отчётов"),
        offset: z.number().int().optional().describe("Смещение"),
      },
    },

    get_acquiring_details: {
      description: "[Финансы] Детализация отчёта об издержках на приём платежей за период",
      schema: {
        dateFrom: z.string().describe("Начало периода"),
        dateTo: z.string().describe("Конец периода"),
        limit: z.number().int().max(100000).optional().describe("Строк в ответе"),
        rrdId: z.number().int().optional().describe("Курсор пагинации"),
      },
    },

    list_documents: {
      description: "[Финансы] Список документов продавца (акты, уведомления и т.д.)",
      schema: {
        beginTime: z.string().optional().describe("Начало периода (YYYY-MM-DD)"),
        endTime: z.string().optional().describe("Конец периода (YYYY-MM-DD)"),
        category: z.string().optional().describe("ID категории документов"),
        limit: z.number().int().max(50).optional().describe("Макс. 50"),
        offset: z.number().int().optional().describe("Смещение"),
        sort: z.enum(["date", "category"]).optional().describe("Сортировка"),
        order: z.enum(["desc", "asc"]).optional().describe("Порядок сортировки"),
      },
    },

    list_document_categories: {
      description: "[Финансы] Категории документов продавца",
      schema: {
        locale: z.enum(["ru", "en", "zh"]).optional().describe("Язык названий категорий"),
      },
    },
  },

  handlers: {
    get_balance: (client) => client.get("finance", "/api/v1/account/balance"),

    list_sales_reports: (client, args) =>
      client.post("finance", "/api/finance/v1/sales-reports/list", {
        dateFrom: args.dateFrom,
        dateTo: args.dateTo,
        limit: args.limit,
        offset: args.offset,
        period: args.period,
      }),

    get_realization_report: (client, args) =>
      client.post("finance", "/api/finance/v1/sales-reports/detailed", {
        dateFrom: args.dateFrom,
        dateTo: args.dateTo,
        limit: args.limit,
        rrdId: args.rrdId,
        period: args.period,
        fields: args.fields,
      }),

    get_realization_report_by_id: (client, args) => {
      const reportId = args.reportId as number;
      return client.post("finance", `/api/finance/v1/sales-reports/detailed/${reportId}`, {
        limit: args.limit,
        rrdId: args.rrdId,
        fields: args.fields,
      });
    },

    list_acquiring_reports: (client, args) =>
      client.post("finance", "/api/finance/v1/acquiring/list", {
        dateFrom: args.dateFrom,
        dateTo: args.dateTo,
        limit: args.limit,
        offset: args.offset,
      }),

    get_acquiring_details: (client, args) =>
      client.post("finance", "/api/finance/v1/acquiring/detailed", {
        dateFrom: args.dateFrom,
        dateTo: args.dateTo,
        limit: args.limit,
        rrdId: args.rrdId,
      }),

    list_documents: (client, args) =>
      client.get("documents", "/api/v1/documents/list", {
        beginTime: args.beginTime as string | undefined,
        endTime: args.endTime as string | undefined,
        category: args.category as string | undefined,
        limit: args.limit as number | undefined,
        offset: args.offset as number | undefined,
        sort: args.sort as string | undefined,
        order: args.order as string | undefined,
      }),

    list_document_categories: (client, args) =>
      client.get("documents", "/api/v1/documents/categories", {
        locale: args.locale as string | undefined,
      }),
  },
});
