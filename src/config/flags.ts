/**
 * Feature flags. Unfinished modules stay hidden or clearly labelled until their flag is on.
 * NEXT_PUBLIC_* values are inlined at build time.
 */
export const FLAGS = {
  office: process.env.NEXT_PUBLIC_FEATURE_OFFICE === "true",
  examAi: process.env.NEXT_PUBLIC_FEATURE_EXAM_AI !== "false",
  supabase: Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY),
} as const;

export type FlagName = keyof typeof FLAGS;
