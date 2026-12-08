import { handleApiRequest } from "@/lib/api/rest";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: Request, ctx: { params: Promise<{ category: string; operation: string }> }) {
  const { category, operation } = await ctx.params;
  return handleApiRequest(req, `${category}/${operation}`);
}
