import type { WBClient } from "../client.js";
import { coreTools } from "./core.js";
import { financeTools } from "./finance.js";
import { pricesTools } from "./prices.js";
import { reportsTools } from "./reports.js";
import { formatToolResult, type ToolDefinition } from "./types.js";

const modules = [coreTools, financeTools, pricesTools, reportsTools];

export const toolSchemas: Record<string, ToolDefinition> = {};
const handlers: Record<
  string,
  (client: WBClient, args: Record<string, unknown>) => Promise<unknown>
> = {};

for (const mod of modules) {
  Object.assign(toolSchemas, mod.schemas);
  Object.assign(handlers, mod.handlers);
}

export type ToolName = keyof typeof toolSchemas;

export async function handleTool(
  client: WBClient,
  name: ToolName,
  args: Record<string, unknown>,
): Promise<unknown> {
  const handler = handlers[name as string];
  if (!handler) {
    throw new Error(`Unknown tool: ${String(name)}`);
  }
  return handler(client, args);
}

export { formatToolResult };
