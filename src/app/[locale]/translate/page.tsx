import { TranslateTool } from "@/components/tools/translate/translate-tool";
import { toolRoute } from "@/lib/seo/tool-route";

const r = toolRoute("file-translator", () => <TranslateTool />, "ai");
export const generateMetadata = r.generateMetadata;
export default r.Page;
