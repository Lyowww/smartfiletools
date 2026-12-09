"use client";

import { LinkButton } from "@/components/ui/primitives";
import { LocalLink, useT } from "@/i18n/provider";

export default function NotFound() {
  const t = useT();
  const popular = [
    { href: "/pdf", label: t.nav.pdf },
    { href: "/convert", label: t.nav.convert },
    { href: "/image-to-text", label: t.nav.ocr },
    { href: "/cv-builder", label: t.nav.cv },
    { href: "/translate", label: t.nav.translate },
    { href: "/ai", label: t.nav.ai },
  ];
  return (
    <div className="mx-auto max-w-md space-y-4 py-20 text-center">
      <p className="text-grad-accent text-6xl font-bold">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">{t.ui.pageNotFound}</h1>
      <p className="text-muted">{t.ui.notFoundBody}</p>
      <LinkButton href="/">{t.ui.goHome}</LinkButton>
      <ul className="flex flex-wrap justify-center gap-2 pt-4">
        {popular.map((p) => (
          <li key={p.href}>
            <LocalLink href={p.href} className="glass inline-block rounded-full px-4 py-1.5 text-sm hover:text-fg">
              {p.label}
            </LocalLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
