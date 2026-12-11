import { el } from "./dom";

export interface Choice {
  value: string;
  label: string;
  /** A short symbol shown before the label. */
  icon?: string;
}

export interface Dropdown {
  root: HTMLElement;
  readonly value: string;
  set(value: string): void;
}

const SEARCH_FROM = 8;
let count = 0;

/** A styled listbox that replaces the native <select>: icons, keyboard control and search for long lists. */
export function dropdown(opts: { label: string; choices: Choice[]; value?: string; searchLabel?: string; onChange?: (value: string) => void }): Dropdown {
  const id = `dd${++count}`;
  let value = opts.value ?? opts.choices[0]?.value ?? "";
  let shown = opts.choices;
  let active = 0;

  const text = el("span", { class: "dd-text" });
  const btn = el("button", { class: "dd-btn", type: "button" }, text, el("span", { class: "dd-chev", ariaHidden: "true" }));
  btn.setAttribute("role", "combobox");
  btn.setAttribute("aria-label", opts.label);
  btn.setAttribute("aria-haspopup", "listbox");
  btn.setAttribute("aria-expanded", "false");
  btn.setAttribute("aria-controls", id);

  const search = el("input", { class: "field dd-search", type: "search", autocomplete: "off", placeholder: opts.searchLabel ?? "" });
  search.setAttribute("aria-label", opts.searchLabel ?? opts.label);
  search.hidden = opts.choices.length < SEARCH_FROM;
  const list = el("ul", { class: "dd-list", id });
  list.setAttribute("role", "listbox");
  list.setAttribute("aria-label", opts.label);
  const panel = el("div", { class: "dd-panel", hidden: true }, search, list);
  const root = el("div", { class: "dd" }, btn, panel);

  const content = (c: Choice | undefined) => [...(c?.icon ? [el("span", { class: "dd-icon", ariaHidden: "true" }, c.icon)] : []), el("span", {}, c?.label ?? "-")];
  const paint = () => text.replaceChildren(...content(opts.choices.find((c) => c.value === value)));

  const highlight = () => {
    [...list.children].forEach((li, i) => li.classList.toggle("active", i === active));
    list.children[active]?.scrollIntoView({ block: "nearest" });
    const current = list.children[active]?.id;
    if (current) btn.setAttribute("aria-activedescendant", current);
  };

  const draw = () => {
    list.replaceChildren(
      ...shown.map((c, i) => {
        const li = el("li", { class: "dd-option", id: `${id}-${i}` }, ...content(c));
        li.setAttribute("role", "option");
        li.setAttribute("aria-selected", String(c.value === value));
        li.addEventListener("pointermove", () => {
          active = i;
          highlight();
        });
        // pointerdown would move focus away before the click lands.
        li.addEventListener("pointerdown", (e) => e.preventDefault());
        li.addEventListener("click", () => pick(c));
        return li;
      }),
    );
    highlight();
  };

  const close = () => {
    panel.hidden = true;
    btn.setAttribute("aria-expanded", "false");
    btn.removeAttribute("aria-activedescendant");
    document.removeEventListener("pointerdown", outside, true);
  };
  const outside = (e: Event) => {
    if (!root.contains(e.target as Node)) close();
  };
  const open = () => {
    search.value = "";
    shown = opts.choices;
    active = Math.max(0, shown.findIndex((c) => c.value === value));
    panel.hidden = false;
    btn.setAttribute("aria-expanded", "true");
    // Open upwards when there is not enough room below.
    const box = btn.getBoundingClientRect();
    root.classList.toggle("up", innerHeight - box.bottom < 260 && box.top > innerHeight - box.bottom);
    draw();
    document.addEventListener("pointerdown", outside, true);
    if (!search.hidden) search.focus();
  };
  const pick = (c: Choice | undefined) => {
    if (!c) return;
    const changed = c.value !== value;
    value = c.value;
    paint();
    close();
    btn.focus();
    if (changed) opts.onChange?.(value);
  };

  btn.addEventListener("click", () => (panel.hidden ? open() : close()));
  search.addEventListener("input", () => {
    const q = search.value.trim().toLowerCase();
    shown = opts.choices.filter((c) => c.label.toLowerCase().includes(q));
    active = 0;
    draw();
  });
  root.addEventListener("keydown", (e) => {
    if (panel.hidden) {
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        open();
      }
      return;
    }
    const move = (i: number) => {
      e.preventDefault();
      active = Math.max(0, Math.min(shown.length - 1, i));
      highlight();
    };
    if (e.key === "ArrowDown") move(active + 1);
    else if (e.key === "ArrowUp") move(active - 1);
    else if (e.key === "Home") move(0);
    else if (e.key === "End") move(shown.length - 1);
    else if (e.key === "Enter" || (e.key === " " && e.target === btn)) {
      e.preventDefault();
      pick(shown[active]);
    } else if (e.key === "Escape") {
      e.preventDefault();
      close();
      btn.focus();
    } else if (e.key === "Tab") close();
  });

  paint();
  return {
    root,
    get value() {
      return value;
    },
    set(next: string) {
      value = next;
      paint();
    },
  };
}
