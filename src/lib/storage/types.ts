/**
 * Storage adapter for user documents. Paths are always generated server-side as
 * `{userId}/{uuid}-{safeName}` — user input never becomes a path segment directly.
 */
import { safeFileName } from "../core/files";

export interface StoredObject {
  path: string;
  size: number;
  contentType: string;
}

export interface StorageAdapter {
  readonly enabled: boolean;
  upload(userId: string, name: string, body: Blob | Uint8Array, contentType: string): Promise<StoredObject>;
  signedUrl(path: string, expiresInSeconds: number): Promise<string>;
  remove(paths: string[]): Promise<void>;
}

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function buildObjectPath(userId: string, name: string, uuid: string): string {
  if (!UUID_RE.test(userId) || !UUID_RE.test(uuid)) throw new Error("Invalid id");
  return `${userId}/${uuid}-${safeFileName(name).replace(/\s+/g, "_")}`;
}

/** True only for paths inside the user's own prefix (defence in depth on top of RLS). */
export function isOwnPath(userId: string, path: string): boolean {
  return path.startsWith(`${userId}/`) && !path.includes("..") && !path.includes("//");
}

export class NoopStorageAdapter implements StorageAdapter {
  readonly enabled = false;
  async upload(): Promise<StoredObject> {
    throw new Error("Cloud storage is not configured.");
  }
  async signedUrl(): Promise<string> {
    throw new Error("Cloud storage is not configured.");
  }
  async remove(): Promise<void> {}
}
