"use client";

import type { MouseEvent } from "react";
import { Icon } from "@/components/ui/icon";
import { Badge } from "@/components/ui/primitives";
import { LocalLink } from "@/i18n/provider";
import type { ToolEntry } from "@/lib/seo/tools";
import { SECTION_COLORS, sectionOfHref } from "@/config/section-colors";

/** Pass an already-localized tool entry. */
export function ToolCard({ tool, className }: { tool: ToolEntry; className?: string }) {
  function move(e: MouseEvent<HTMLAnchorElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  }
  return (
    <LocalLink
      href={tool.href}
      onMouseMove={move}
      className={`glass spotlight snow-roof group relative flex h-full flex-col gap-4 rounded-[var(--radius)] p-5 transition duration-300 hover:-translate-y-1 hover:shadow-[0_24px_50px_-24px_rgb(0_0_0/0.45)] ${className ?? ""}`}
    >
      <div className="flex items-center justify-between">
        <span className="grid size-11 place-items-center rounded-[13px] text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.3)] transition duration-300 group-hover:scale-105" style={{ background: SECTION_COLORS[sectionOfHref(tool.href)] }}>
          <Icon name={tool.icon} className="size-5" />
        </span>
        {tool.badge && <Badge tone={tool.badge === "pro" ? "accent" : "warning"}>{tool.badge}</Badge>}
      </div>
      <div className="space-y-1">
        <h3 className="font-semibold tracking-tight">{tool.name}</h3>
        <p className="text-sm leading-relaxed text-muted">{tool.short}</p>
      </div>
      <Icon name="chevron-right" className="absolute right-4 bottom-5 size-4 text-fg opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
    </LocalLink>
  );
}
