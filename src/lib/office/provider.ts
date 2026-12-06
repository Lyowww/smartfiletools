/**
 * Office editor provider abstraction. The real editor (ONLYOFFICE Docs) runs on a separately
 * hosted Document Server; this app only builds signed editor configs and receives save callbacks.
 * SERVER ONLY.
 */
import { signHs256 } from "./jwt";

export type OfficeDocType = "word" | "cell" | "slide";

export interface OfficeDocumentRef {
  /** Unique per document *version* (ONLYOFFICE caches by key). */
  key: string;
  title: string;
  fileType: "docx" | "xlsx" | "pptx";
  /** URL the Document Server downloads the file from (short-lived signed storage URL). */
  url: string;
}

export interface OfficeEditorConfig {
  documentServerUrl: string;
  config: Record<string, unknown>;
}

export interface OfficeProvider {
  readonly id: "onlyoffice" | "disabled";
  readonly enabled: boolean;
  buildEditorConfig(doc: OfficeDocumentRef, user: { id: string; name: string }, mode: "edit" | "view"): OfficeEditorConfig;
}

const DOC_TYPE: Record<OfficeDocumentRef["fileType"], OfficeDocType> = { docx: "word", xlsx: "cell", pptx: "slide" };

export class DisabledOfficeProvider implements OfficeProvider {
  readonly id = "disabled" as const;
  readonly enabled = false;
  buildEditorConfig(): OfficeEditorConfig {
    throw new Error("Office editing is not configured. See docs/OFFICE_INTEGRATION.md.");
  }
}

export class OnlyOfficeProvider implements OfficeProvider {
  readonly id = "onlyoffice" as const;
  readonly enabled = true;

  constructor(
    private readonly serverUrl: string,
    private readonly jwtSecret: string,
    private readonly callbackUrl: string,
  ) {}

  buildEditorConfig(doc: OfficeDocumentRef, user: { id: string; name: string }, mode: "edit" | "view"): OfficeEditorConfig {
    const config: Record<string, unknown> = {
      document: { fileType: doc.fileType, key: doc.key, title: doc.title, url: doc.url, permissions: { edit: mode === "edit", download: true, print: true } },
      documentType: DOC_TYPE[doc.fileType],
      editorConfig: { callbackUrl: this.callbackUrl, mode, user: { id: user.id, name: user.name }, customization: { forcesave: false } },
    };
    config.token = signHs256(config, this.jwtSecret);
    return { documentServerUrl: this.serverUrl.replace(/\/$/, ""), config };
  }
}

export function getOfficeProvider(): OfficeProvider {
  const url = process.env.ONLYOFFICE_URL;
  const secret = process.env.ONLYOFFICE_JWT_SECRET;
  const site = process.env.NEXT_PUBLIC_SITE_URL;
  if (process.env.NEXT_PUBLIC_FEATURE_OFFICE !== "true" || !url || !secret || !site) return new DisabledOfficeProvider();
  return new OnlyOfficeProvider(url, secret, `${site.replace(/\/$/, "")}/api/office/callback`);
}

/** Only accept save-callback download URLs that point at our own Document Server. */
export function isTrustedOfficeUrl(candidate: string, serverUrl: string | undefined): boolean {
  if (!serverUrl) return false;
  try {
    const a = new URL(candidate);
    const b = new URL(serverUrl);
    return a.protocol === "https:" && a.host === b.host;
  } catch {
    return false;
  }
}
