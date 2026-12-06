import { NextResponse } from "next/server";
import { z } from "zod";
import { sanitizeLanguageName } from "@/lib/translate/languages";
import { runTranslate, translateStatus } from "@/lib/translate/service";

export const runtime = "nodejs";
export const maxDuration = 60;
export const dynamic = "force-dynamic";

const schema = z.object({
  items: z.array(z.string().trim().min(1).max(6_000)).min(1).max(40),
  target: z.string().min(2).max(60),
  context: z.array(z.string().max(400)).max(3).optional(),
  hint: z.string().max(120).optional(),
});

export async function GET(req: Request) {
  return NextResponse.json(await translateStatus(req.headers), { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  if (!(req.headers.get("content-type") ?? "").includes("application/json")) return NextResponse.json({ error: "bad_request", message: "Expected JSON." }, { status: 415 });
  const raw = await req.text();
  if (raw.length > 60_000) return NextResponse.json({ error: "input_too_long", message: "Request is too large." }, { status: 413 });
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_request", message: "Invalid JSON." }, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  const target = parsed.success ? sanitizeLanguageName(parsed.data.target) : null;
  if (!parsed.success || !target || parsed.data.items.join("").length > 14_000) return NextResponse.json({ error: "bad_request", message: "Invalid request." }, { status: 400 });

  const out = await runTranslate(req.headers, { items: parsed.data.items, target, context: parsed.data.context, hint: parsed.data.hint });
  return NextResponse.json(out.body, { status: out.status, headers: out.headers });
}
