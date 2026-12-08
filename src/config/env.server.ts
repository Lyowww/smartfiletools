import "server-only";
import { z } from "zod";

/** Validated server environment. Optional integrations are allowed to be empty. */
const schema = z.object({
  OPENROUTER_API_KEY: z.string().optional(),
  OPENROUTER_MODELS: z.string().optional(),
  OPENROUTER_PRO_MODELS: z.string().optional(),
  AI_GLOBAL_DAILY_LIMIT: z.coerce.number().int().min(0).default(500),
  ANON_KEY_SALT: z.string().optional(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().optional(),
  NEXT_PUBLIC_SUPABASE_URL: z.string().url().optional().or(z.literal("")),
  ONLYOFFICE_URL: z.string().url().optional().or(z.literal("")),
  ONLYOFFICE_JWT_SECRET: z.string().optional(),
});

export const serverEnv = schema.parse(process.env);

if (process.env.NODE_ENV === "production" && !serverEnv.ANON_KEY_SALT) {
  console.warn("[env] ANON_KEY_SALT is not set; anonymous quota keys use a development salt.");
}
