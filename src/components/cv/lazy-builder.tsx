"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";

function Placeholder({ text }: { text: string }) {
  return <div className="glass grid min-h-[70vh] place-items-center rounded-[28px] p-8 text-muted" role="status">{text}</div>;
}

const Builder = dynamic(() => import("@/components/tools/cv/cv-builder").then((m) => m.CvBuilder), {
  ssr: false,
  loading: () => <div className="glass min-h-[70vh] animate-pulse rounded-[28px]" aria-busy />,
});

/**
 * CV Studio, fetched only when the visitor gets close to it, so the text above it loads without the editor's code.
 * The placeholder keeps its height, so nothing jumps.
 */
export function LazyCvBuilder({ loading }: { loading: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "300px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={ref} className="min-h-[70vh]">
      {near ? <Builder /> : <Placeholder text={loading} />}
    </div>
  );
}
