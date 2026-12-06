import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { buildObjectPath, isOwnPath, type StorageAdapter, type StoredObject } from "./types";

export const USER_BUCKET = "user-files";

/** Supabase Storage adapter. Use with the user's RLS client for user actions, or the admin client for trusted callbacks. */
export class SupabaseStorageAdapter implements StorageAdapter {
  readonly enabled = true;
  constructor(private readonly sb: SupabaseClient) {}

  async upload(userId: string, name: string, body: Blob | Uint8Array, contentType: string): Promise<StoredObject> {
    const path = buildObjectPath(userId, name, crypto.randomUUID());
    const { error } = await this.sb.storage.from(USER_BUCKET).upload(path, body, { contentType, upsert: false });
    if (error) throw new Error(`upload failed: ${error.message}`);
    return { path, size: body instanceof Blob ? body.size : body.byteLength, contentType };
  }

  async overwrite(userId: string, path: string, body: Uint8Array, contentType: string): Promise<void> {
    if (!isOwnPath(userId, path)) throw new Error("path outside user prefix");
    const { error } = await this.sb.storage.from(USER_BUCKET).upload(path, body, { contentType, upsert: true });
    if (error) throw new Error(`overwrite failed: ${error.message}`);
  }

  async signedUrl(path: string, expiresInSeconds: number): Promise<string> {
    const { data, error } = await this.sb.storage.from(USER_BUCKET).createSignedUrl(path, expiresInSeconds);
    if (error || !data) throw new Error(`signed url failed: ${error?.message}`);
    return data.signedUrl;
  }

  async remove(paths: string[]): Promise<void> {
    if (paths.length === 0) return;
    const { error } = await this.sb.storage.from(USER_BUCKET).remove(paths);
    if (error) throw new Error(`remove failed: ${error.message}`);
  }
}
