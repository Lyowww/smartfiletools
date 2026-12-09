import { browser } from "wxt/browser";
import { defineContentScript } from "wxt/utils/define-content-script";

/** Lets the user drag a rectangle over the page. Injected on demand (never on every page). */
export default defineContentScript({
  registration: "runtime",
  main() {
    document.getElementById("sft-select-overlay")?.remove();
    const hint = (window as unknown as { __sftHint?: string }).__sftHint ?? "Drag to select. Esc to cancel.";

    const overlay = document.createElement("div");
    overlay.id = "sft-select-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", hint);
    Object.assign(overlay.style, { position: "fixed", inset: "0", zIndex: "2147483647", cursor: "crosshair", background: "rgba(10,12,30,.35)", userSelect: "none" });
    const box = document.createElement("div");
    Object.assign(box.style, { position: "fixed", border: "2px solid #4f7cff", background: "transparent", display: "none", pointerEvents: "none" });
    const label = document.createElement("div");
    label.textContent = hint;
    Object.assign(label.style, { position: "fixed", top: "16px", left: "50%", transform: "translateX(-50%)", padding: "8px 14px", borderRadius: "999px", background: "#111827", color: "#fff", font: "14px system-ui,sans-serif", pointerEvents: "none" });
    overlay.append(box, label);
    document.documentElement.append(overlay);

    let start: { x: number; y: number } | null = null;
    const rectOf = (e: MouseEvent) => {
      const x = Math.min(start!.x, e.clientX), y = Math.min(start!.y, e.clientY);
      return { x, y, w: Math.abs(e.clientX - start!.x), h: Math.abs(e.clientY - start!.y) };
    };
    const close = () => {
      overlay.remove();
      removeEventListener("keydown", onKey, true);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    addEventListener("keydown", onKey, true);
    overlay.addEventListener("mousedown", (e) => {
      start = { x: e.clientX, y: e.clientY };
      // Dim everything except the chosen rectangle, so the text being picked stays clearly visible.
      overlay.style.background = "transparent";
      box.style.boxShadow = "0 0 0 100vmax rgba(10,12,30,.45)";
      box.style.display = "block";
    });
    overlay.addEventListener("mousemove", (e) => {
      if (!start) return;
      const r = rectOf(e);
      Object.assign(box.style, { left: `${r.x}px`, top: `${r.y}px`, width: `${r.w}px`, height: `${r.h}px` });
    });
    overlay.addEventListener("mouseup", async (e) => {
      if (!start) return;
      const rect = rectOf(e);
      close();
      if (rect.w < 8 || rect.h < 8) return;
      await new Promise((r) => setTimeout(r, 150)); // the overlay must be gone before the picture is taken
      await browser.runtime.sendMessage({ type: "area-selected", rect, dpr: devicePixelRatio });
    });
  },
});
