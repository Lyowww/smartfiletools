/** OpenAPI 3.1 description, for Postman, code generators and automation tools. */
import { API_ERRORS } from "./errors";
import { paramsSchema } from "./execute";
import { API_LIMITS } from "./limits";
import { OPERATIONS, type Operation } from "./operations";

const errorResponse = {
  description: "Error",
  content: {
    "application/json": {
      schema: {
        type: "object",
        properties: { error: { type: "object", properties: { code: { type: "string", enum: Object.keys(API_ERRORS) }, message: { type: "string" }, requestId: { type: "string" } }, required: ["code", "message"] } },
      },
    },
  },
};

function requestBody(operation: Operation) {
  const schema = paramsSchema(operation);
  const required = schema.required ?? [];
  const content: Record<string, unknown> = {};
  const spec = operation.files;
  if (spec) {
    content["multipart/form-data"] = {
      schema: {
        type: "object",
        properties: { file: spec.max > 1 ? { type: "array", items: { type: "string", format: "binary" }, minItems: spec.min, maxItems: spec.max } : { type: "string", format: "binary" }, ...schema.properties },
        required: [...(spec.min ? ["file"] : []), ...required],
      },
    };
  }
  content["application/json"] = {
    schema: {
      type: "object",
      properties: {
        ...(spec ? { files: { type: "array", minItems: spec.min, maxItems: spec.max, items: { type: "object", properties: { name: { type: "string" }, data: { type: "string", contentEncoding: "base64" } }, required: ["data"] } } } : {}),
        ...schema.properties,
      },
      required: [...(spec?.min ? ["files"] : []), ...required],
    },
  };
  return { required: true, content };
}

export function openApi(siteUrl: string) {
  return {
    openapi: "3.1.0",
    info: {
      title: "SmartFileTools API",
      version: "1.0.0",
      description: `Free beta. ${API_LIMITS.perMinute} requests a minute and ${API_LIMITS.perDay} a day per key; requests up to ${API_LIMITS.maxRequestBytes / 1024 / 1024} MB.`,
    },
    servers: [{ url: `${siteUrl}/api/v1` }],
    security: [{ apiKey: [] }],
    components: { securitySchemes: { apiKey: { type: "http", scheme: "bearer" } } },
    paths: Object.fromEntries(
      OPERATIONS.map((o) => [
        `/${o.id}`,
        {
          post: {
            operationId: o.tool,
            summary: o.summary,
            tags: [o.category],
            requestBody: requestBody(o),
            responses: {
              200: {
                description: "Result",
                content: o.returns === "json" ? { "application/json": { schema: { type: "object" } } } : { [o.id === "pdf/split" ? "application/zip" : "application/pdf"]: { schema: { type: "string", format: "binary" } } },
              },
              default: errorResponse,
            },
          },
        },
      ]),
    ),
  };
}
