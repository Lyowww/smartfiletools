import { OcrTool } from "@/components/tools/ocr-tool";
import { toolRoute } from "@/lib/seo/tool-route";

const r = toolRoute("image-to-text", () => <OcrTool defaultLangs={["eng"]} />, "ocr");
export const generateMetadata = r.generateMetadata;
export default r.Page;
