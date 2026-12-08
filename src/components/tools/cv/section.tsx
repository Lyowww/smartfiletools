"use client";

import { useId, useRef, type ReactNode } from "react";
import { Icon } from "@/components/ui/icon";
import { GlassCard } from "@/components/ui/primitives";
import { cn } from "@/lib/core/cn";

/** A category that opens and closes. The content stays mounted, so half-typed text is not lost. */
export function Section({ title, summary, aside, open, onToggle, children, className }: { title: string; summary?: string; aside?: ReactNode; open: boolean; onToggle: () => void; children: ReactNode; className?: string }) {
  const id = useId();
  const root = useRef<HTMLDivElement>(null);
  return (
    <div ref={root} className="scroll-mt-24">
      <GlassCard className={className}>
        <h3>
          <button
            type="button"
            aria-expanded={open}
            aria-controls={id}
            className="flex w-full items-center gap-3 p-4 text-left"
            onClick={() => {
              onToggle();
              // Closing the category above moves this one up; keep its title on screen.
              requestAnimationFrame(() => root.current?.scrollIntoView({ block: "nearest" }));
            }}
          >
            {aside}
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{title}</span>
              {summary && <span className="block truncate text-xs text-subtle">{summary}</span>}
            </span>
            <Icon name="chevron-down" className={cn("size-5 shrink-0 text-subtle transition-transform", open && "rotate-180")} />
          </button>
        </h3>
        <div id={id} hidden={!open} className="px-5 pb-5">
          {children}
        </div>
      </GlassCard>
    </div>
  );
}
