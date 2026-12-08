import type { ApiErrorCode } from "@/lib/api/errors";
import type { ApiCategory } from "@/lib/api/operations";

export type DevSection = ApiCategory | "mcp" | "widgets";

export interface DevStrings {
  nav: string;
  metaTitle: string;
  metaDescription: string;
  title: string;
  lead: string;
  beta: string;
  pickTitle: string;
  pickBody: string;
  sections: Record<DevSection, { title: string; body: string }>;
  openGuide: string;
  notAvailableTitle: string;
  notAvailable: string;
  key: {
    title: string;
    body: string;
    name: string;
    namePlaceholder: string;
    email: string;
    create: string;
    created: string;
    copy: string;
    copied: string;
    once: string;
    failed: string;
    tooMany: string;
    unavailable: string;
    invalid: string;
  };
  quickTitle: string;
  quickSteps: [string, string, string];
  authTitle: string;
  auth: string;
  limitsTitle: string;
  /** {perMinute} {perDay} {request} {mcpResult} */
  limits: string[];
  errorsTitle: string;
  errorsIntro: string;
  errorHead: [string, string, string];
  errors: Record<ApiErrorCode, string>;
  privacyTitle: string;
  privacy: string;
  openapiTitle: string;
  openapi: string;
  back: string;
  guideTitle: string;
  guide: { api: string[]; mcp: string[]; widgets: string[] };
  endpoints: string;
  input: string;
  /** {n} {type} */
  inputFiles: string;
  inputFile: string;
  inputTextOrFile: string;
  fileTypes: { pdf: string; image: string; xlsx: string; text: string };
  fields: string;
  noFields: string;
  fieldHead: [string, string, string];
  required: string;
  optional: string;
  request: string;
  response: string;
  responseFile: string;
  responseZip: string;
  jsonBody: string;
  /** Descriptions by operation id and by "id.field"; English comes from the API itself. */
  ops: Record<string, string>;
  mcp: {
    connectTitle: string;
    claudeCode: string;
    config: string;
    toolsTitle: string;
    filesTitle: string;
    files: string;
    testTitle: string;
  };
  widgets: {
    snippetTitle: string;
    listTitle: string;
    optionsTitle: string;
    options: string[];
    preview: string;
  };
}
