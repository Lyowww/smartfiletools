import { NextResponse } from "next/server";
import { z } from "zod";
import { getOfficeProvider } from "@/lib/office/provider";
import { SupabaseStorageAdapter } from "@/lib/storage/supabase";
import { getSession, getSupabaseServer } from "@/lib/supabase/server";

export const runtime = "nodejs";

const schema = z.object({ documentId: z.string().uuid(), mode: z.enum(["edit", "view"]).default("edit") });

/** Returns a signed ONLYOFFICE editor config for one of the caller's own documents. */
export async function POST(req: Request) {
  const provider = getOfficeProvider();
  if (!provider.enabled) return NextResponse.json({ error: "not_configured", message: "Office editing isn't enabled on this deployment." }, { status: 503 });

  const session = await getSession();
  const sb = await getSupabaseServer();
  if (!session.userId || !sb) return NextResponse.json({ error: "unauthorized" }, { status: 401 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "bad_request" }, { status: 400 });

  // RLS guarantees the row belongs to the caller.
  const { data: doc } = await sb.from("documents").select("id, name, storage_path, updated_at").eq("id", parsed.data.documentId).maybeSingle();
  const ext = doc?.name?.split(".").pop()?.toLowerCase();
  if (!doc || !doc.storage_path || (ext !== "docx" && ext !== "xlsx" && ext !== "pptx")) {
    return NextResponse.json({ error: "not_found" }, { status: 404 });
  }

  const url = await new SupabaseStorageAdapter(sb).signedUrl(doc.storage_path, 600);
  const version = new Date(doc.updated_at as string).getTime().toString(36);
  const cfg = provider.buildEditorConfig(
    { key: `${doc.id}-${version}`, title: doc.name as string, fileType: ext, url },
    { id: session.userId, name: session.email ?? "User" },
    parsed.data.mode,
  );
  return NextResponse.json(cfg, { headers: { "Cache-Control": "no-store" } });
}
