import Image from "next/image";
import { exampleCopy } from "@/content/cv/examples";
import { cvUi } from "@/content/cv/ui";
import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/dictionaries";
import { LocalLink } from "@/i18n/provider";
import { getTemplate } from "@/lib/cv/templates";
import { GALLERY, SHOT, templateShot } from "./gallery-items";

export function TemplateGallery({ locale }: { locale: Locale }) {
  const ui = cvUi(locale);
  return (
    <section className="space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">{ui.gallery}</h2>
      <p className="max-w-2xl text-muted">{ui.galleryLead}</p>
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {GALLERY.map(({ template, example }) => {
          const name = getTemplate(template)!.name;
          return (
            <li key={template}>
              <LocalLink href={`/cv-builder/templates/${template}`} className="glass block rounded-2xl p-2 transition hover:-translate-y-1">
                <Image
                  src={templateShot(locale, template)}
                  alt={fmt(ui.templateAlt, { name, role: exampleCopy(locale, example).name })}
                  {...SHOT}
                  sizes="(min-width: 1024px) 260px, (min-width: 768px) 30vw, 45vw"
                  className="h-auto w-full rounded-lg bg-white"
                />
                <span className="block px-1 pt-2 pb-1 text-sm font-semibold">{fmt(ui.useTemplate, { name })}</span>
              </LocalLink>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
