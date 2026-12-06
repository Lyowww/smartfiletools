import { AiAssistant } from "@/components/tools/ai/ai-assistant";
import { toolRoute } from "@/lib/seo/tool-route";

const r = toolRoute("document-summarizer", () => <AiAssistant defaultTask="summarize" />, "ai");
export const generateMetadata = r.generateMetadata;
export default r.Page;
