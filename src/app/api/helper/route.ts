import { NextResponse } from "next/server";
import { z } from "zod";
import { LOCALES } from "@/i18n/config";
import { runAi } from "@/lib/ai/service";
import { buildHelperMessages, readHelperAnswer } from "@/lib/helper/prompt";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_QUESTION = 400;
const schema = z.object({
  locale: z.enum(LOCALES),
  question: z.string().trim().min(2).max(MAX_QUESTION),
  history: z.array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().max(900) })).max(6).default([]),
});

export async function POST(req: Request) {
  const raw = await req.text();
  let json: unknown = null;
  if (raw.length <= 20_000) {
    try {
      json = JSON.parse(raw);
    } catch {
      /* handled below */
    }
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) return NextResponse.json({ error: "bad_request", message: "Invalid request." }, { status: 400 });
  const { question, history, locale } = parsed.data;

  const chars = question.length + history.reduce((n, t) => n + t.content.length, 0);
  const res = await runAi(req.headers, "helper", buildHelperMessages(question, history, locale), chars, 500, { temperature: 0.3 });
  const body = res.status === 200 ? readHelperAnswer(String(res.body.text), question) : null;
  return NextResponse.json(
    body ? { text: body.text, places: body.places.map((p) => p.id) } : res.body,
    { status: res.status, headers: { "Cache-Control": "no-store", ...res.headers } },
  );
}
