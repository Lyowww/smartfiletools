import { NextResponse } from "next/server";
import { verifyHs256 } from "@/lib/office/jwt";
import { isTrustedOfficeUrl } from "@/lib/office/provider";
import { SupabaseStorageAdapter } from "@/lib/storage/supabase";
import { getSupabaseAdmin } from "@/lib/supabase/server";
import { logEvent } from "@/lib/security/request";

export const runtime = "nodejs";

interface CallbackBody {
  key?: string;
  status?: number;
  url?: string;
}

const MAX_SAVE_BYTES = 150 * 1024 * 1024;

/**
 * ONLYOFFICE save callback. Requests must carry a valid JWT signed with ONLYOFFICE_JWT_SECRET, and the
 * download URL must point at our own Document Server (no arbitrary remote fetching).
 * Status 2 = ready for saving, 6 = force-save. ONLYOFFICE expects {"error":0} on success.
 */
export async function POST(req: Request) {
  const secret = process.env.ONLYOFFICE_JWT_SECRET;
  const server = process.env.ONLYOFFICE_URL;
  if (process.env.NEXT_PUBLIC_FEATURE_OFFICE !== "true" || !secret || !server) return NextResponse.json({ error: 1 }, { status: 503 });

  const raw = (await req.json().catch(() => null)) as (CallbackBody & { token?: string }) | null;
  const bearer = req.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const token = raw?.token ?? bearer;
  const verified = token ? verifyHs256<CallbackBody & { payload?: CallbackBody }>(token, secret) : null;
  if (!verified) return NextResponse.json({ error: 1 }, { status: 401 });
  const body: CallbackBody = verified.payload ?? verified;

  if (body.status !== 2 && body.status !== 6) return NextResponse.json({ error: 0 });
  if (!body.url || !body.key || !isTrustedOfficeUrl(body.url, server)) return NextResponse.json({ error: 1 }, { status: 400 });

  const admin = getSupabaseAdmin();
  if (!admin) return NextResponse.json({ error: 1 }, { status: 503 });
  const documentId = body.key.slice(0, 36);
  const { data: doc } = await admin.from("documents").select("id, user_id, storage_path, mime_type").eq("id", documentId).maybeSingle();
  if (!doc?.storage_path) return NextResponse.json({ error: 1 }, { status: 404 });

  const res = await fetch(body.url, { redirect: "error" });
  const len = Number(res.headers.get("content-length") ?? 0);
  if (!res.ok || len > MAX_SAVE_BYTES) return NextResponse.json({ error: 1 }, { status: 502 });
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.byteLength > MAX_SAVE_BYTES) return NextResponse.json({ error: 1 }, { status: 413 });

  await new SupabaseStorageAdapter(admin).overwrite(doc.user_id as string, doc.storage_path as string, bytes, doc.mime_type as string);
  await admin.from("documents").update({ size_bytes: bytes.byteLength, updated_at: new Date().toISOString() }).eq("id", doc.id);
  logEvent("office.saved", { documentId: doc.id as string, bytes: bytes.byteLength });
  return NextResponse.json({ error: 0 });
}
