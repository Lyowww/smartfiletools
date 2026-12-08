/** Validates a request against an operation and runs it. Shared by REST and MCP. */
import { z } from "zod";
import { PdfError } from "@/lib/pdf/operations";
import { ApiError } from "./errors";
import type { InputFile, Operation, OperationResult } from "./operations";

const PDF_ERROR = { encrypted: "encrypted_pdf", invalid: "invalid_file", unsupported_text: "unsupported_text", bad_input: "bad_request" } as const;

export const paramsSchema = (operation: Operation) => z.toJSONSchema(operation.params, { io: "input" }) as { properties?: Record<string, { type?: string; description?: string; enum?: unknown[] }>; required?: string[] };

export async function execute(operation: Operation, files: InputFile[], params: Record<string, unknown>, maxResultBytes: number): Promise<OperationResult> {
  const spec = operation.files;
  if (!spec && files.length) throw new ApiError("bad_request", "This operation takes no files.");
  if (spec && (files.length < spec.min || files.length > spec.max)) {
    const wanted = spec.min === spec.max ? `${spec.min}` : `${spec.min} to ${spec.max}`;
    throw new ApiError("bad_request", `This operation takes ${wanted} file(s); ${files.length} were sent.`);
  }
  const known = paramsSchema(operation).properties ?? {};
  const unknown = Object.keys(params).filter((k) => !(k in known));
  if (unknown.length) throw new ApiError("bad_request", `Unknown field: ${unknown.join(", ")}.`);
  const parsed = operation.params.safeParse(params);
  if (!parsed.success) {
    const issue = parsed.error.issues[0]!;
    throw new ApiError("bad_request", `${issue.path.join(".") || "request"}: ${issue.message}`);
  }
  let result: OperationResult;
  try {
    result = await operation.run({ files, params: parsed.data });
  } catch (err) {
    if (err instanceof PdfError) throw new ApiError(PDF_ERROR[err.code], err.message);
    throw err;
  }
  if (result.type === "file" && result.bytes.byteLength > maxResultBytes) {
    throw new ApiError("result_too_large", `The result is larger than ${Math.floor(maxResultBytes / 1024 / 1024)} MB. Send a smaller file or process it in parts.`);
  }
  return result;
}

/** Files arrive in JSON (and MCP) as {name, data}, where data is base64. */
export function decodeFiles(value: unknown): InputFile[] {
  if (value === undefined) return [];
  if (!Array.isArray(value)) throw new ApiError("bad_request", '"files" must be an array of {name, data}.');
  return value.slice(0, 41).map((f, i) => {
    const item = f as { name?: unknown; data?: unknown };
    if (!item || typeof item.data !== "string") throw new ApiError("bad_request", `files.${i}.data must be a base64 string.`);
    const data = item.data.replace(/^data:[^,]*,/, "").replace(/\s+/g, "");
    if (!data || !/^[A-Za-z0-9+/_-]+={0,2}$/.test(data)) throw new ApiError("bad_request", `files.${i}.data is not valid base64.`);
    return { name: typeof item.name === "string" && item.name ? item.name.slice(0, 200) : `file-${i + 1}`, bytes: new Uint8Array(Buffer.from(data, "base64")) };
  });
}
