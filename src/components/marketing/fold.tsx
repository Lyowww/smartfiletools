import type { ReactNode } from "react";
import { Icon } from "@/components/ui/icon";

/** Explanatory text that stays closed until asked for. It is still in the page, so search engines read it. */
export function Fold({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="glass group/fold rounded-2xl">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4">
        <h2 className="font-semibold">{title}</h2>
        <Icon name="chevron-down" className="size-4 shrink-0 text-subtle transition group-open/fold:rotate-180" />
      </summary>
      <div className="space-y-3 px-4 pb-4">{children}</div>
    </details>
  );
}
