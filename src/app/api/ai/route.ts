import { NextResponse } from "next/server";
import { z } from "zod";
import { runAi } from "@/lib/ai/service";
import { parseCvAnswer } from "@/lib/cv/ai-changes";
import { parseTailorAnswer } from "@/lib/cv/tailor";
import { hasMixedScript } from "@/lib/translate/prompt";
import { ASSISTANT_TASKS, buildAssistantMessages, buildCvImproveMessages, buildCvMessages, buildEditMessages, buildExamCheckMessages, buildExamMessages, buildOcrMessages, OUTPUT_LANGUAGES } from "@/lib/ai/prompts";
import { EDIT_KINDS, isUsableAnswer } from "@/lib/ai/edit";
import { MAX_AI_IMAGES, MAX_AI_IMAGE_CHARS } from "@/lib/ai/image-limits";
import { CHECK_ATTEMPTS, VISION_ATTEMPTS } from "@/lib/ai/models";

export const runtime = "nodejs";
export const maxDuration = 60;

const MAX_CHARS = 60_000; // absolute ceiling; per-plan limits are enforced by the quota check
// Hosts limit a request body to about 4.5 MB.
const MAX_IMAGE_BODY = MAX_AI_IMAGES * MAX_AI_IMAGE_CHARS + 20_000;
const language = z.enum(OUTPUT_LANGUAGES).default("auto");
/** Pictures arrive inside the request only: a web address is refused, so the server never fetches one. */
const image = z.string().max(MAX_AI_IMAGE_CHARS, "That picture is too large.").regex(/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/, "Unsupported picture.");

const schema = z.discriminatedUnion("feature", [
  z.object({
    feature: z.literal("assistant"),
    task: z.enum(ASSISTANT_TASKS),
    text: z.string().trim().min(1, "Enter some text.").max(MAX_CHARS),
    language,
    question: z.string().trim().max(500).optional(),
  }),
  z.object({
    feature: z.literal("cv_improve"),
    section: z.string().trim().min(1).max(60),
    text: z.string().trim().min(1).max(8_000),
    language,
  }),
  z.object({
    feature: z.literal("cv"),
    mode: z.enum(["import", "edit", "tailor", "ats"]),
    content: z.string().trim().min(1).max(30_000),
    instruction: z.string().trim().max(1_000).default(""),
    job: z.string().trim().max(8_000).default(""),
  }),
  z.object({
    feature: z.literal("exam_explain"),
    question: z.string().trim().max(4_000).default(""),
    images: z.array(image).max(MAX_AI_IMAGES).default([]),
    language,
  }),
  z.object({
    feature: z.literal("ocr"),
    images: z.array(image).min(1).max(MAX_AI_IMAGES),
  }),
  z.object({
    feature: z.literal("edit"),
    kind: z.enum(EDIT_KINDS),
    instruction: z.string().trim().min(2, "Say what to change.").max(1_000),
    content: z.string().max(MAX_CHARS),
  }),
]);

export async function POST(req: Request) {
  const type = req.headers.get("content-type") ?? "";
  if (!type.includes("application/json")) return NextResponse.json({ error: "bad_request", message: "Expected JSON." }, { status: 415 });
  const raw = await req.text();
  if (raw.length > Math.max(MAX_CHARS * 2 + 10_000, MAX_IMAGE_BODY)) return NextResponse.json({ error: "input_too_long", message: "Request is too large." }, { status: 413 });

  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_request", message: "Invalid JSON." }, { status: 400 });
  }
  const parsed = schema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ error: "bad_request", message: parsed.error.issues[0]?.message ?? "Invalid request." }, { status: 400 });
  }
  const input = parsed.data;
  // Only the picture features may send a large body.
  if (input.feature !== "exam_explain" && input.feature !== "ocr" && raw.length > MAX_CHARS * 2 + 10_000) {
    return NextResponse.json({ error: "input_too_long", message: "Request is too large." }, { status: 413 });
  }
  if (input.feature === "exam_explain" && !input.images.length && input.question.length < 3) {
    return NextResponse.json({ error: "bad_request", message: "Type a question or add a photo first." }, { status: 400 });
  }
  if (input.feature === "assistant" && input.task === "ask" && !input.question) {
    return NextResponse.json({ error: "bad_request", message: "Type a question about the text." }, { status: 400 });
  }

  if (input.feature === "cv" && (input.mode === "edit" || input.mode === "ats") && input.instruction.length < 2) {
    return NextResponse.json({ error: "bad_request", message: "Say what to change." }, { status: 400 });
  }

  if (input.feature === "cv" && input.mode === "tailor" && input.job.length < 40) {
    return NextResponse.json({ error: "bad_request", message: "Paste more of the job description." }, { status: 400 });
  }

  if (input.feature === "exam_explain") {
    const messages = buildExamMessages(input);
    const res = await runAi(req.headers, input.feature, messages, input.question.length, 16_000, {
      temperature: 0,
      models: VISION_ATTEMPTS,
      reasoning: "high",
      totalMs: 42_000,
      wholeAnswer: true,
      check: { messages: (draft) => buildExamCheckMessages(messages, draft), models: CHECK_ATTEMPTS },
    });
    return NextResponse.json(res.body, { status: res.status, headers: { "Cache-Control": "no-store", ...res.headers } });
  }
  if (input.feature === "ocr") {
    const res = await runAi(req.headers, input.feature, buildOcrMessages(input), 0, 16_000, { temperature: 0, models: VISION_ATTEMPTS, reasoning: "low", wholeAnswer: true });
    return NextResponse.json(res.body, { status: res.status, headers: { "Cache-Control": "no-store", ...res.headers } });
  }

  const call =
    input.feature === "cv"
      ? input.mode === "tailor" || input.mode === "ats"
        ? // A short answer: a handful of suggestions.
          { messages: buildCvMessages(input), chars: input.content.length + input.job.length + input.instruction.length, tokens: 1_800 }
        : { messages: buildCvMessages(input), chars: input.content.length + input.instruction.length, tokens: Math.min(12_000, input.content.length + 2_000) }
      : input.feature === "edit"
      ? // Room for a full rewrite of the file; operations are much shorter.
        { messages: buildEditMessages(input), chars: input.content.length + input.instruction.length, tokens: Math.min(16_000, input.content.length + 2_000) }
      : input.feature === "assistant"
      ? { messages: buildAssistantMessages(input), chars: input.text.length + (input.question?.length ?? 0), tokens: 2500 }
      : { messages: buildCvImproveMessages(input), chars: input.text.length, tokens: 1200 };

  // An edit the editor couldn't apply is retried on the next model instead of being shown as an error.
  const options =
    input.feature === "edit"
      ? { temperature: 0.2, accept: (answer: string) => isUsableAnswer(input.kind, answer, input.content) }
      : input.feature === "cv" && (input.mode === "tailor" || input.mode === "ats")
        ? { temperature: 0.2, accept: (answer: string) => parseTailorAnswer(answer) !== null && !(hasMixedScript(answer.replace(/\\[nrt]/g, " "), "Armenian") && !hasMixedScript(input.content, "Armenian")) }
      : input.feature === "cv"
        ? // Reading a CV copies it, so it is kept literal; an unreadable answer goes to the next model.
          { temperature: 0.1, accept: (answer: string) => parseCvAnswer(answer) !== null && !(hasMixedScript(answer.replace(/\\[nrt]/g, " "), "Armenian") && !hasMixedScript(input.content, "Armenian")) }
        : {};
  const res = await runAi(req.headers, input.feature, call.messages, call.chars, call.tokens, options);
  return NextResponse.json(res.body, { status: res.status, headers: { "Cache-Control": "no-store", ...res.headers } });
}
