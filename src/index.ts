#!/usr/bin/env node
/**
 * Wildberries Seller API MCP Server.
 *
 * Usage:
 *   WB_API_TOKEN=... wb-mcp-server          # stdio transport (Cursor, Claude Desktop)
 *   WB_API_TOKEN=... wb-mcp-server --http   # HTTP transport on port 3000
 */
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { WBClient } from "./client.js";
import { getTokenFromEnv } from "./config.js";
import { formatToolResult, handleTool, toolSchemas, type ToolName } from "./tools/index.js";

const token = getTokenFromEnv();

if (!token) {
  process.stderr.write(
    "ERROR: WB_API_TOKEN (or WB_TOKEN) environment variable is required.\n" +
      "Create a token at: https://seller.wildberries.ru/supplier-settings/access-to-api\n",
  );
  process.exit(1);
}

const client = new WBClient({ token });

const server = new McpServer({
  name: "wb-mcp-server",
  version: "1.1.0",
});

function toShape(schema: Record<string, z.ZodTypeAny>): z.ZodRawShape {
  return schema;
}

for (const [name, def] of Object.entries(toolSchemas)) {
  const toolName = name as ToolName;
  const shape =
    Object.keys(def.schema).length > 0
      ? toShape(def.schema as Record<string, z.ZodTypeAny>)
      : {};

  server.registerTool(
    toolName,
    {
      description: def.description,
      inputSchema: shape,
    },
    async (args) => {
      try {
        const result = await handleTool(client, toolName, args as Record<string, unknown>);
        return {
          content: [{ type: "text", text: formatToolResult(result) }],
        };
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        return {
          content: [{ type: "text", text: `Error: ${message}` }],
          isError: true,
        };
      }
    },
  );
}

const useHttp = process.argv.includes("--http");

if (useHttp) {
  const { StreamableHTTPServerTransport } = await import(
    "@modelcontextprotocol/sdk/server/streamableHttp.js"
  );
  const http = await import("node:http");

  const PORT = parseInt(process.env.PORT ?? "3000", 10);

  const httpServer = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? "/", `http://localhost:${PORT}`);

    if (url.pathname === "/mcp" && req.method === "POST") {
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
      });
      await server.connect(transport);
      await transport.handleRequest(req, res);
    } else if (url.pathname === "/health") {
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          status: "ok",
          tools: Object.keys(toolSchemas).length,
        }),
      );
    } else {
      res.writeHead(404);
      res.end("Not found");
    }
  });

  httpServer.listen(PORT, () => {
    process.stderr.write(`[wb-mcp-server] HTTP server on http://localhost:${PORT}/mcp\n`);
  });
} else {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write("[wb-mcp-server] Connected via stdio\n");
}
