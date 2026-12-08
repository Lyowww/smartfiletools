"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Input } from "@/components/ui/primitives";
import { useT } from "@/i18n/provider";
import { EditorFrame, Loading, ToolBtn, type EditorProps } from "./frame";
import { Ic } from "./doc-icons";

interface Overlay {
  text: string;
  x: number;
  y: number;
  size: number;
  color: string;
}

const MAX_SIDE = 3000;
const INIT = {
  rot: 0,
  flipH: false,
  flipV: false,
  bright: 100,
  contrast: 100,
  sat: 100,
  blur: 0,
  gray: false,
  scale: 100,
  l: 0,
  t: 0,
  r: 0,
  b: 0,
};

function Slider({
  label,
  value,
  min,
  max,
  onChange,
  unit = "",
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  onChange: (v: number) => void;
  unit?: string;
}) {
  return (
    <label className="flex items-center gap-3 text-sm">
      <span className="w-28 shrink-0 text-muted">{label}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        className="min-w-0 flex-1 accent-[var(--accent)]"
      />
      <span className="w-12 text-right tabular-nums text-subtle">
        {value}
        {unit}
      </span>
    </label>
  );
}

/** Canvas image editor: rotate, flip, crop, resize, colour filters and text overlays. */
export default function ImageEditor({
  name,
  blob,
  onDone,
  onClose,
}: EditorProps) {
  const t = useT();
  const e = t.ui.edit;
  const ext = name.split(".").pop()?.toLowerCase() ?? "png";
  const canvas = useRef<HTMLCanvasElement>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [s, setS] = useState(INIT);
  const [texts, setTexts] = useState<Overlay[]>([]);

  useEffect(() => {
    const url = URL.createObjectURL(
      blob.type
        ? blob
        : new Blob([blob], {
            type: ext === "svg" ? "image/svg+xml" : `image/${ext}`,
          }),
    );
    const el = new Image();
    el.onload = () => setImg(el);
    el.src = url;
    return () => URL.revokeObjectURL(url);
  }, [blob, ext]);

  const draw = useCallback(
    (target: HTMLCanvasElement) => {
      if (!img) return;
      const nw = img.naturalWidth || 800;
      const nh = img.naturalHeight || 600;
      const k = Math.min(1, MAX_SIDE / Math.max(nw, nh));
      const w = Math.round(nw * k);
      const h = Math.round(nh * k);
      const odd = s.rot % 180 !== 0;
      const rc = document.createElement("canvas");
      rc.width = odd ? h : w;
      rc.height = odd ? w : h;
      const rx = rc.getContext("2d")!;
      rx.translate(rc.width / 2, rc.height / 2);
      rx.rotate((s.rot * Math.PI) / 180);
      rx.scale(s.flipH ? -1 : 1, s.flipV ? -1 : 1);
      rx.drawImage(img, -w / 2, -h / 2, w, h);
      const sx = (rc.width * s.l) / 100;
      const sy = (rc.height * s.t) / 100;
      const sw = Math.max(1, rc.width * (1 - (s.l + s.r) / 100));
      const sh = Math.max(1, rc.height * (1 - (s.t + s.b) / 100));
      const ow = Math.max(1, Math.round((sw * s.scale) / 100));
      const oh = Math.max(1, Math.round((sh * s.scale) / 100));
      target.width = ow;
      target.height = oh;
      const ctx = target.getContext("2d")!;
      ctx.filter = `brightness(${s.bright}%) contrast(${s.contrast}%) saturate(${s.sat}%) grayscale(${s.gray ? 100 : 0}%) blur(${s.blur}px)`;
      ctx.drawImage(rc, sx, sy, sw, sh, 0, 0, ow, oh);
      ctx.filter = "none";
      for (const o of texts) {
        if (!o.text) continue;
        ctx.font = `600 ${Math.round((o.size / 100) * oh)}px system-ui, sans-serif`;
        ctx.fillStyle = o.color;
        ctx.textBaseline = "top";
        ctx.shadowColor = "rgba(0,0,0,.35)";
        ctx.shadowBlur = Math.round(oh / 200);
        o.text
          .split("\n")
          .forEach((line, i) =>
            ctx.fillText(
              line,
              (o.x / 100) * ow,
              (o.y / 100) * oh + i * (o.size / 100) * oh * 1.2,
            ),
          );
      }
    },
    [img, s, texts],
  );

  useEffect(() => {
    if (canvas.current) draw(canvas.current);
  }, [draw]);

  const save = async () => {
    const out = document.createElement("canvas");
    draw(out);
    const type =
      ext === "jpg" || ext === "jpeg"
        ? "image/jpeg"
        : ext === "webp"
          ? "image/webp"
          : "image/png";
    const outExt = type === "image/png" ? "png" : ext;
    const b = await new Promise<Blob | null>((r) => out.toBlob(r, type, 0.92));
    if (!b) throw new Error("Couldn't save the image.");
    onDone(
      b,
      outExt === ext ? undefined : name.replace(/\.[^.]+$/, `.${outExt}`),
    );
  };

  const set = (p: Partial<typeof INIT>) => setS((x) => ({ ...x, ...p }));
  const upd = (i: number, p: Partial<Overlay>) =>
    setTexts((x) => x.map((o, a) => (a === i ? { ...o, ...p } : o)));

  return (
    <EditorFrame title={name} onSave={save} onClose={onClose} canSave={!!img}>
      {!img ? (
        <Loading />
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1fr_20rem]">
          <div className="grid min-h-60 place-items-center rounded-2xl bg-[var(--line)] p-3">
            <canvas
              ref={canvas}
              className="max-h-[56vh] max-w-full rounded-lg bg-[repeating-conic-gradient(#8883_0_25%,transparent_0_50%)_50%/16px_16px]"
            />
          </div>
          <div className="space-y-3">
            <div className="flex flex-wrap gap-1.5">
              <ToolBtn
                label={e.rotateL}
                onClick={() => set({ rot: (s.rot + 270) % 360 })}
              >
                <Ic n="rotateLeft" />
              </ToolBtn>
              <ToolBtn
                label={e.rotateR}
                onClick={() => set({ rot: (s.rot + 90) % 360 })}
              >
                <Ic n="rotateRight" />
              </ToolBtn>
              <ToolBtn
                label={e.flipH}
                onClick={() => set({ flipH: !s.flipH })}
                active={s.flipH}
              >
                <Ic n="flipH" />
              </ToolBtn>
              <ToolBtn
                label={e.flipV}
                onClick={() => set({ flipV: !s.flipV })}
                active={s.flipV}
              >
                <Ic n="flipV" />
              </ToolBtn>
              <ToolBtn
                label={e.gray}
                onClick={() => set({ gray: !s.gray })}
                active={s.gray}
              >
                B&amp;W
              </ToolBtn>
              <ToolBtn
                label={e.reset}
                onClick={() => {
                  setS(INIT);
                  setTexts([]);
                }}
              >
                <Ic n="undo" />
              </ToolBtn>
            </div>
            <Slider
              label={e.brightness}
              value={s.bright}
              min={20}
              max={200}
              onChange={(v) => set({ bright: v })}
              unit="%"
            />
            <Slider
              label={e.contrast}
              value={s.contrast}
              min={20}
              max={200}
              onChange={(v) => set({ contrast: v })}
              unit="%"
            />
            <Slider
              label={e.saturation}
              value={s.sat}
              min={0}
              max={250}
              onChange={(v) => set({ sat: v })}
              unit="%"
            />
            <Slider
              label={e.blur}
              value={s.blur}
              min={0}
              max={20}
              onChange={(v) => set({ blur: v })}
              unit="px"
            />
            <Slider
              label={e.size}
              value={s.scale}
              min={10}
              max={200}
              onChange={(v) => set({ scale: v })}
              unit="%"
            />
            <p className="pt-1 text-sm font-medium">{e.crop}</p>
            <Slider
              label={e.cropL}
              value={s.l}
              min={0}
              max={90 - s.r}
              onChange={(v) => set({ l: v })}
              unit="%"
            />
            <Slider
              label={e.cropR}
              value={s.r}
              min={0}
              max={90 - s.l}
              onChange={(v) => set({ r: v })}
              unit="%"
            />
            <Slider
              label={e.cropT}
              value={s.t}
              min={0}
              max={90 - s.b}
              onChange={(v) => set({ t: v })}
              unit="%"
            />
            <Slider
              label={e.cropB}
              value={s.b}
              min={0}
              max={90 - s.t}
              onChange={(v) => set({ b: v })}
              unit="%"
            />
            <Button
              size="sm"
              variant="secondary"
              icon="plus"
              onClick={() =>
                setTexts((x) => [
                  ...x,
                  { text: "Text", x: 8, y: 8, size: 10, color: "#ffffff" },
                ])
              }
            >
              {e.addText}
            </Button>
            {texts.map((o, i) => (
              <div
                key={i}
                className="space-y-2 rounded-2xl bg-[var(--line)] p-3"
              >
                <div className="flex gap-2">
                  <Input
                    value={o.text}
                    onChange={(ev) => upd(i, { text: ev.target.value })}
                    aria-label={e.textVal}
                    className="h-9"
                  />
                  <input
                    type="color"
                    value={o.color}
                    onChange={(ev) => upd(i, { color: ev.target.value })}
                    aria-label={e.color}
                    className="size-9 shrink-0 cursor-pointer rounded-lg bg-transparent"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    icon="trash"
                    aria-label={e.remove}
                    onClick={() => setTexts((x) => x.filter((_, a) => a !== i))}
                  />
                </div>
                <Slider
                  label="X"
                  value={o.x}
                  min={0}
                  max={100}
                  onChange={(v) => upd(i, { x: v })}
                  unit="%"
                />
                <Slider
                  label="Y"
                  value={o.y}
                  min={0}
                  max={100}
                  onChange={(v) => upd(i, { y: v })}
                  unit="%"
                />
                <Slider
                  label={e.textSize}
                  value={o.size}
                  min={2}
                  max={40}
                  onChange={(v) => upd(i, { size: v })}
                  unit="%"
                />
              </div>
            ))}
          </div>
        </div>
      )}
    </EditorFrame>
  );
}
