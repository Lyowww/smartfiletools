import { openApi } from "@/lib/api/openapi";
import { SITE } from "@/config/site";

export const dynamic = "force-static";

export const GET = () => Response.json(openApi(SITE.url));
