import { OcrTool } from "@/components/tools/ocr-tool";
import { toolRoute } from "@/lib/seo/tool-route";

const r = toolRoute("armenian-ocr", () => <OcrTool defaultLangs={["hye", "eng"]} />, "ocr");
export const generateMetadata = r.generateMetadata;
export default r.Page;
