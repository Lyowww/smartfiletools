"use client";

import { useEffect, useState } from "react";
import { Button, Input, Notice, Textarea } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import { EditorFrame, Loading, type EditorProps } from "./frame";

interface S {
  title: string;
  body: string;
}

/** Text editor for PPTX slides (title + bullet lines). */
export default function SlidesEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const [slides, setSlides] = useState<S[] | null>(null);
  const [pics, setPics] = useState(false);

  useEffect(() => {
    let alive = true;
    (async () => {
      const raw = await (
        await import("@/lib/convert/office-lite")
      ).readPptxText(await blob.arrayBuffer());
      if (!alive) return;
      setPics(raw.some((s) => s.length === 0));
      setSlides(
        raw.map((s) => ({ title: s[0] ?? "", body: s.slice(1).join("\n") })),
      );
    })();
    return () => {
      alive = false;
    };
  }, [blob]);

  const upd = (i: number, p: Partial<S>) =>
    setSlides((s) => s!.map((x, a) => (a === i ? { ...x, ...p } : x)));

  const save = async () => {
    if (!slides) return;
    const { pptxFromSlides } = await import("@/lib/convert/browser");
    onDone(
      await pptxFromSlides(
        slides.map((s) => ({
          title: s.title || undefined,
          lines: s.body.split("\n").filter((l) => l.trim()),
        })),
      ),
    );
  };

  return (
    <EditorFrame
      title={name}
      onSave={save}
      onClose={onClose}
      canSave={!!slides && !pics}
    >
      {!slides ? (
        <Loading />
      ) : pics ? (
        <Notice tone="warning">{t.ui.edit.slidePics}</Notice>
      ) : (
        <div className="space-y-3">
          {slides.map((s, i) => (
            <div key={i} className="space-y-2 rounded-2xl bg-[var(--line)] p-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-medium">
                  {t.ui.edit.slide} {i + 1}
                </p>
                <Button
                  size="sm"
                  variant="ghost"
                  icon="trash"
                  disabled={slides.length < 2}
                  onClick={() => setSlides((x) => x!.filter((_, a) => a !== i))}
                >
                  {t.ui.edit.delSlide}
                </Button>
              </div>
              <Input
                value={s.title}
                onChange={(e) => upd(i, { title: e.target.value })}
                aria-label={t.ui.edit.slideTitle}
                placeholder={t.ui.edit.slideTitle}
              />
              <Textarea
                value={s.body}
                onChange={(e) => upd(i, { body: e.target.value })}
                aria-label={t.ui.edit.slideBody}
                placeholder={t.ui.edit.slideBody}
                className="min-h-24"
              />
            </div>
          ))}
          <Button
            variant="secondary"
            icon="plus"
            onClick={() => setSlides((x) => [...x!, { title: "", body: "" }])}
          >
            {t.ui.edit.addSlide}
          </Button>
        </div>
      )}
    </EditorFrame>
  );
}
