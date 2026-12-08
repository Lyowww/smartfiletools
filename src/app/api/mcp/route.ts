import { SITE } from "@/config/site";
import { handleMcpRequest } from "@/lib/api/mcp";

export const runtime = "nodejs";
export const maxDuration = 60;

export const POST = (req: Request) => handleMcpRequest(req, new URL(SITE.url).origin);

// No server-initiated stream and no sessions to close.
const notAllowed = () => new Response(null, { status: 405, headers: { Allow: "POST" } });
export const GET = notAllowed;
export const DELETE = notAllowed;
