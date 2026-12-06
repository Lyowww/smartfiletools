import { AiAssistant } from "@/components/tools/ai/ai-assistant";
import { toolRoute } from "@/lib/seo/tool-route";

const r = toolRoute("ai-assistant", () => <AiAssistant />, "ai");
export const generateMetadata = r.generateMetadata;
export default r.Page;
