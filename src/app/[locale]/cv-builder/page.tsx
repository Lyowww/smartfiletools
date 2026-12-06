import { ToolPage, toolMetadata } from "@/components/marketing/tool-page";
import { CvBuilder } from "@/components/tools/cv/cv-builder";
import { TemplateIndex } from "@/components/tools/cv/template-index";
import { type LocaleParams, resolveLocale } from "@/lib/seo/tool-route";
import { getTool } from "@/lib/seo/tools";

const tool = getTool("cv-builder")!;

export async function generateMetadata({ params }: LocaleParams) {
  return toolMetadata(tool, await resolveLocale(params));
}

export default async function CvBuilderPage({ params }: LocaleParams) {
  const locale = await resolveLocale(params);
  return (
    <ToolPage tool={tool} locale={locale}>
      <CvBuilder />
      <TemplateIndex locale={locale} />
    </ToolPage>
  );
}
