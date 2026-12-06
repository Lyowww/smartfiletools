"use client";

import { LinkButton } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";

export default function NotFound() {
  const t = useT();
  return (
    <div className="mx-auto max-w-md space-y-4 py-20 text-center">
      <p className="text-grad-accent text-6xl font-bold">404</p>
      <h1 className="text-3xl font-semibold tracking-tight">{t.ui.pageNotFound}</h1>
      <p className="text-muted">{t.ui.notFoundBody}</p>
      <LinkButton href="/">{t.ui.goHome}</LinkButton>
    </div>
  );
}
