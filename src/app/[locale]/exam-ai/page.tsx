import { notFound } from "next/navigation";
import { ExamTool } from "@/components/tools/exam/exam-tool";
import { FLAGS } from "@/config/flags";
import { toolRoute } from "@/lib/seo/tool-route";

const r = toolRoute("exam-ai", () => <ExamTool />, "ai");
export const generateMetadata = r.generateMetadata;
export default function ExamAiPage(props: Parameters<typeof r.Page>[0]) {
  if (!FLAGS.examAi) notFound();
  return r.Page(props);
}
