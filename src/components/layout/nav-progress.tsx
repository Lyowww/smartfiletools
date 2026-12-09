"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * A thin bar at the top that starts the instant an internal link is clicked and finishes when the new page
 * arrives, so a slow page never looks like a dead click.
 */
export function NavProgress() {
  const pathname = usePathname();
  const [state, setState] = useState<"idle" | "run" | "done">("idle");
  const last = useRef(pathname);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || (url.pathname === location.pathname && url.search === location.search)) return;
      clearTimeout(timer.current);
      setState("run");
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    if (pathname === last.current) return;
    last.current = pathname;
    // The page changed: show the bar finishing, then hide it.
    Promise.resolve().then(() => setState("done"));
    timer.current = setTimeout(() => setState("idle"), 350);
    return () => clearTimeout(timer.current);
  }, [pathname]);

  if (state === "idle") return null;
  return (
    <div aria-hidden className="pointer-events-none fixed inset-x-0 top-0 z-[300] h-[3px]">
      <div className={state === "run" ? "nav-progress-run h-full bg-gradient-to-r from-accent to-fuchsia-500" : "h-full w-full bg-gradient-to-r from-accent to-fuchsia-500 opacity-0 transition-opacity duration-300"} />
    </div>
  );
}
