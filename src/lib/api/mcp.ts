/**
 * MCP server over Streamable HTTP, without sessions: each POST carries one JSON-RPC message and gets a JSON
 * answer. The tools are the REST operations, with files sent and returned as base64.
 */
import { logEvent, requestId } from "@/lib/security/request";
import { track } from "@/lib/stats/store";
import { ApiError, errorBody } from "./errors";
import { decodeFiles, execute, paramsSchema } from "./execute";
import { authenticate, consume, getKeyStore, type KeyStore } from "./keys";
import { API_LIMITS } from "./limits";
import { findTool, OPERATIONS, type Operation } from "./operations";
import { readBody } from "./rest";

export const MCP_PROTOCOLS = ["2025-11-25", "2025-06-18", "2025-03-26", "2024-11-05"];

type Id = string | number | null;
const reply = (id: Id, result: unknown) => Response.json({ jsonrpc: "2.0", id, result }, { headers: { "Cache-Control": "no-store" } });
const rpcError = (id: Id, code: number, message: string, status = 200) => Response.json({ jsonrpc: "2.0", id, error: { code, message } }, { status });

export function toolDefinition(operation: Operation) {
  const schema = paramsSchema(operation);
  const properties: Record<string, unknown> = { ...schema.properties };
  const required = [...(schema.required ?? [])];
  const spec = operation.files;
  if (spec) {
    properties.files = {
      type: "array",
      minItems: spec.min,
      maxItems: spec.max,
      description: `${spec.accept} file(s), base64-encoded. The whole request may be at most ${API_LIMITS.maxRequestBytes / 1024 / 1024} MB.`,
      items: { type: "object", properties: { name: { type: "string" }, data: { type: "string", description: "base64" } }, required: ["data"] },
    };
    if (spec.min > 0) required.push("files");
  }
  return { name: operation.tool, description: operation.summary, inputSchema: { type: "object", properties, ...(required.length ? { required } : {}), additionalProperties: false } };
}

async function callTool(operation: Operation, args: Record<string, unknown>) {
  const { files, ...params } = args;
  const result = await execute(operation, decodeFiles(files), params, API_LIMITS.maxMcpResultBytes);
  if (result.type === "json") return { content: [{ type: "text", text: JSON.stringify(result.data) }], structuredContent: result.data };
  return {
    content: [
      { type: "text", text: JSON.stringify({ name: result.name, mimeType: result.mime, bytes: result.bytes.byteLength, ...result.meta }) },
      { type: "resource", resource: { uri: `file:///${encodeURIComponent(result.name)}`, mimeType: result.mime, blob: Buffer.from(result.bytes).toString("base64") } },
    ],
  };
}

export async function handleMcpRequest(req: Request, siteOrigin: string, store: KeyStore | null = getKeyStore()): Promise<Response> {
  const origin = req.headers.get("origin");
  // Required by the protocol: a web page elsewhere must not drive this server from a visitor's browser.
  if (origin && origin !== siteOrigin && origin !== new URL(req.url).origin) return new Response("Forbidden origin", { status: 403 });
  let hash: string;
  try {
    if (!store) throw new ApiError("unavailable", "The API is not set up on this server yet.");
    hash = await authenticate(store, req.headers);
  } catch (err) {
    const known = err instanceof ApiError ? err : new ApiError("internal_error", "Something went wrong.");
    return Response.json(errorBody(known), { status: known.status, headers: known.headers });
  }

  let message: { jsonrpc?: unknown; id?: unknown; method?: unknown; params?: Record<string, unknown> };
  try {
    message = JSON.parse(new TextDecoder().decode(await readBody(req)));
  } catch (err) {
    if (err instanceof ApiError) return rpcError(null, -32600, err.message, err.status);
    return rpcError(null, -32700, "Parse error", 400);
  }
  if (!message || Array.isArray(message) || message.jsonrpc !== "2.0") return rpcError(null, -32600, "Send one JSON-RPC 2.0 message per request.", 400);
  // Notifications and responses need no answer.
  if (typeof message.method !== "string" || message.id === undefined) return new Response(null, { status: 202 });

  const id = message.id as Id;
  const params = message.params ?? {};
  switch (message.method) {
    case "initialize": {
      const wanted = String(params.protocolVersion ?? "");
      return reply(id, {
        protocolVersion: MCP_PROTOCOLS.includes(wanted) ? wanted : MCP_PROTOCOLS[0],
        capabilities: { tools: {} },
        serverInfo: { name: "smartfiletools", title: "SmartFileTools", version: "1.0.0" },
        instructions: "PDF, data conversion and CV tools. Send files as base64 in `files`. Nothing is stored.",
      });
    }
    case "ping":
      return reply(id, {});
    case "tools/list":
      return reply(id, { tools: OPERATIONS.map(toolDefinition) });
    case "tools/call": {
      const operation = findTool(String(params.name ?? ""));
      if (!operation) return rpcError(id, -32602, `Unknown tool: ${String(params.name).slice(0, 60)}`);
      const rid = requestId();
      const started = Date.now();
      try {
        await consume(store!, hash);
        const result = await callTool(operation, (params.arguments ?? {}) as Record<string, unknown>);
        logEvent("mcp", { rid, op: operation.id, ms: Date.now() - started, status: 200 });
        await track("api", `mcp:${operation.id}`);
        return reply(id, result);
      } catch (err) {
        const known = err instanceof ApiError ? err : new ApiError("internal_error", "Something went wrong while processing the request.");
        logEvent("mcp", { rid, op: operation.id, ms: Date.now() - started, status: known.status, code: known.code });
        // Tool failures are results, so the model can read them and correct the call.
        return reply(id, { content: [{ type: "text", text: `${known.code}: ${known.message}` }], isError: true });
      }
    }
    default:
      return rpcError(id, -32601, "Method not found");
  }
}
