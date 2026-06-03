import { z } from "zod";

export type ToolDefinition = {
  description: string;
  schema: Record<string, z.ZodTypeAny>;
};

export type ToolHandler = (
  client: import("../client.js").WBClient,
  args: Record<string, unknown>,
) => Promise<unknown>;

export type ToolModule = {
  schemas: Record<string, ToolDefinition>;
  handlers: Record<string, ToolHandler>;
};

export function defineToolModule(module: ToolModule): ToolModule {
  return module;
}

export function formatToolResult(result: unknown): string {
  if (typeof result === "string") {
    return result;
  }
  return JSON.stringify(result, null, 2);
}
