/** Self-serve key creation, used by the form on the Developers page. */
import { z } from "zod";
import { ApiError, errorBody } from "@/lib/api/errors";
import { createKey, getKeyStore } from "@/lib/api/keys";
import { readBody } from "@/lib/api/rest";
import { addressKey, logEvent } from "@/lib/security/request";

export const runtime = "nodejs";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  // Required, so the site owner can reach whoever holds a key (shown in /admin).
  email: z.string().trim().pipe(z.email().max(200)),
});

export async function POST(req: Request) {
  try {
    // JSON only: another website can't send it without a CORS preflight, which this route doesn't answer.
    if (!(req.headers.get("content-type") ?? "").includes("application/json")) throw new ApiError("bad_request", "Expected JSON.");
    let body: unknown;
    try {
      body = JSON.parse(new TextDecoder().decode(await readBody(req)));
    } catch (err) {
      if (err instanceof ApiError) throw err;
      throw new ApiError("bad_request", "Invalid JSON.");
    }
    const parsed = schema.safeParse(body);
    if (!parsed.success) throw new ApiError("bad_request", "Enter a name of 2 to 80 characters and a valid email.");
    const store = getKeyStore();
    if (!store) throw new ApiError("unavailable", "The API is not set up on this server yet.");
    const key = await createKey(store, { ...parsed.data, address: addressKey(req.headers, process.env.ANON_KEY_SALT) });
    logEvent("api_key_created", {});
    return Response.json({ key }, { status: 201, headers: { "Cache-Control": "no-store" } });
  } catch (err) {
    const known = err instanceof ApiError ? err : new ApiError("internal_error", "The key couldn't be created. Please try again.");
    if (!(err instanceof ApiError)) logEvent("api_key_failed", { type: (err as Error)?.name });
    return Response.json(errorBody(known), { status: known.status });
  }
}
