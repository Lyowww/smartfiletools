"use client";

import { Button } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const t = useT();
  return (
    <div className="mx-auto max-w-md space-y-4 py-20 text-center">
      <h1 className="text-2xl font-semibold tracking-tight">{t.ui.errorTitle}</h1>
      <p className="text-muted">{t.ui.errorBody}</p>
      <Button onClick={reset}>{t.ui.tryAgain}</Button>
    </div>
  );
}
