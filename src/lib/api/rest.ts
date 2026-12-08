/** One REST call: authenticate, count it, read the body, run the operation, send the result. */
import { logEvent, requestId } from "@/lib/security/request";
import { track } from "@/lib/stats/store";
import { ApiError, errorBody } from "./errors";
import { decodeFiles, execute, paramsSchema } from "./execute";
import { authenticate, consume, getKeyStore, type KeyStore } from "./keys";
import { API_LIMITS } from "./limits";
import { findOperation, type InputFile, type Operation, type OperationResult } from "./operations";

const tooLarge = () => new ApiError("payload_too_large", `A request may be at most ${API_LIMITS.maxRequestBytes / 1024 / 1024} MB.`);

/** Reads the body, stopping as soon as it passes the limit. */
export async function readBody(req: Request): Promise<Uint8Array> {
  if (Number(req.headers.get("content-length")) > API_LIMITS.maxRequestBytes) throw tooLarge();
  if (!req.body) return new Uint8Array();
  const chunks: Uint8Array[] = [];
  let size = 0;
  for await (const chunk of req.body as unknown as AsyncIterable<Uint8Array>) {
    size += chunk.byteLength;
    if (size > API_LIMITS.maxRequestBytes) throw tooLarge();
    chunks.push(chunk);
  }
  return new Uint8Array(Buffer.concat(chunks));
}

/** Form fields are text; turn them into the type the operation expects. */
function fromForm(value: string, type: string | undefined, name: string): unknown {
  if (type === "number" || type === "integer") return value.trim() && Number.isFinite(Number(value)) ? Number(value) : value;
  if (type === "boolean") return value === "true" ? true : value === "false" ? false : value;
  if (type === "object" || type === "array") {
    try {
      return JSON.parse(value);
    } catch {
      throw new ApiError("bad_request", `${name} must be JSON.`);
    }
  }
  return value;
}

export async function parseInput(req: Request, operation: Operation): Promise<{ files: InputFile[]; params: Record<string, unknown> }> {
  const type = req.headers.get("content-type") ?? "";
  const body = await readBody(req);
  if (type.includes("multipart/form-data")) {
    let form: FormData;
    try {
      form = await new Response(body as BodyInit, { headers: { "content-type": type } }).formData();
    } catch {
      throw new ApiError("bad_request", "The multipart body couldn't be read.");
    }
    const properties = paramsSchema(operation).properties ?? {};
    const files: InputFile[] = [];
    const params: Record<string, unknown> = {};
    for (const [name, value] of form.entries()) {
      if (typeof value === "string") params[name] = fromForm(value, properties[name]?.type, name);
      else files.push({ name: value.name || `file-${files.length + 1}`, bytes: new Uint8Array(await value.arrayBuffer()) });
    }
    return { files, params };
  }
  if (type.includes("application/json")) {
    let data: unknown;
    try {
      data = JSON.parse(new TextDecoder().decode(body));
    } catch {
      throw new ApiError("bad_request", "Invalid JSON.");
    }
    if (!data || typeof data !== "object" || Array.isArray(data)) throw new ApiError("bad_request", "The JSON body must be an object.");
    const { files, ...params } = data as Record<string, unknown>;
    return { files: decodeFiles(files), params };
  }
  throw new ApiError("bad_request", "Send multipart/form-data or application/json.");
}

export function toResponse(result: OperationResult, headers: Record<string, string>): Response {
  if (result.type === "json") return Response.json(result.data, { headers });
  const ascii = result.name.replace(/[^\x20-\x7e]|["\\]/g, "_");
  return new Response(result.bytes as BodyInit, {
    headers: {
      ...headers,
      ...Object.fromEntries(Object.entries(result.meta ?? {}).map(([k, v]) => [`X-Result-${k}`, String(v)])),
      "Content-Type": result.mime,
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(result.name)}`,
    },
  });
}

export async function handleApiRequest(req: Request, id: string, store: KeyStore | null = getKeyStore()): Promise<Response> {
  const rid = requestId();
  const started = Date.now();
  let headers: Record<string, string> = { "Cache-Control": "no-store", "X-Request-Id": rid };
  try {
    const operation = findOperation(id);
    if (!operation) throw new ApiError("unknown_operation", `There is no operation "${id.slice(0, 60)}".`);
    if (!store) throw new ApiError("unavailable", "The API is not set up on this server yet.");
    const hash = await authenticate(store, req.headers);
    headers = { ...headers, ...(await consume(store, hash)) };
    const { files, params } = await parseInput(req, operation);
    const result = await execute(operation, files, params, API_LIMITS.maxResultBytes);
    logEvent("api", { rid, op: operation.id, ms: Date.now() - started, status: 200 });
    await track("api", operation.id);
    return toResponse(result, headers);
  } catch (err) {
    const known = err instanceof ApiError ? err : new ApiError("internal_error", "Something went wrong while processing the request.");
    // Never log the message of an unexpected error: it can quote the file.
    logEvent("api", { rid, op: id.slice(0, 60), ms: Date.now() - started, status: known.status, code: known.code, type: err instanceof ApiError ? undefined : (err as Error)?.name });
    return Response.json(errorBody(known, rid), { status: known.status, headers: { ...headers, ...known.headers } });
  }
}
