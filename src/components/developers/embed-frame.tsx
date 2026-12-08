"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Tells the host page how tall the widget is, and keeps links from navigating inside the frame. */
export function EmbedFrame({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const root = ref.current!;
    const send = () => window.parent.postMessage({ source: "smartfiletools", type: "height", height: Math.ceil(root.getBoundingClientRect().height) }, "*");
    const observer = new ResizeObserver(send);
    observer.observe(root);
    // Capture phase: runs before the client router would take the click.
    const open = (e: MouseEvent) => {
      const a = (e.target as Element).closest?.("a[href]");
      const href = a?.getAttribute("href");
      if (!href?.startsWith("/")) return;
      e.preventDefault();
      e.stopPropagation();
      window.open(href, "_blank", "noopener");
    };
    root.addEventListener("click", open, true);
    return () => {
      observer.disconnect();
      root.removeEventListener("click", open, true);
    };
  }, []);

  return (
    <div ref={ref} className="space-y-3 p-3">
      {children}
    </div>
  );
}
