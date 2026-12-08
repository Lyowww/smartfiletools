"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/icon";

type J = null | boolean | number | string | J[] | { [k: string]: J };
type Path = (string | number)[];

const kind = (v: J) =>
  v === null
    ? "null"
    : Array.isArray(v)
      ? "array"
      : typeof v === "object"
        ? "object"
        : typeof v;

function setIn(root: J, path: Path, val: J | undefined): J {
  if (!path.length) return val as J;
  const [k, ...rest] = path;
  if (Array.isArray(root)) {
    const c = [...root];
    if (rest.length === 0 && val === undefined) c.splice(k as number, 1);
    else c[k as number] = setIn(root[k as number]!, rest, val);
    return c;
  }
  const o = { ...(root as { [k: string]: J }) };
  if (rest.length === 0 && val === undefined) delete o[k as string];
  else o[k as string] = setIn(o[k as string]!, rest, val);
  return o;
}

const field =
  "h-8 rounded-lg bg-[color-mix(in_oklab,var(--fg)_9%,transparent)] px-2 text-sm outline-none focus:ring-2 focus:ring-[var(--accent)]";

function Leaf({ v, onChange }: { v: J; onChange: (v: J) => void }) {
  const t = kind(v);
  return (
    <span className="inline-flex items-center gap-1">
      <select
        aria-label="Type"
        value={t}
        onChange={(e) =>
          onChange(
            e.target.value === "string"
              ? ""
              : e.target.value === "number"
                ? 0
                : e.target.value === "boolean"
                  ? false
                  : e.target.value === "object"
                    ? {}
                    : e.target.value === "array"
                      ? []
                      : null,
          )
        }
        className={`${field} w-24`}
      >
        {["string", "number", "boolean", "null", "object", "array"].map((x) => (
          <option key={x}>{x}</option>
        ))}
      </select>
      {t === "string" && (
        <input
          aria-label="Value"
          value={v as string}
          onChange={(e) => onChange(e.target.value)}
          className={`${field} min-w-40`}
        />
      )}
      {t === "number" && (
        <input
          aria-label="Value"
          type="number"
          value={v as number}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`${field} w-32`}
        />
      )}
      {t === "boolean" && (
        <select
          aria-label="Value"
          value={String(v)}
          onChange={(e) => onChange(e.target.value === "true")}
          className={`${field} w-24`}
        >
          <option>true</option>
          <option>false</option>
        </select>
      )}
    </span>
  );
}

function Node({
  name,
  v,
  path,
  root,
  set,
}: {
  name: string | number | null;
  v: J;
  path: Path;
  root: J;
  set: (next: J) => void;
}) {
  const [open, setOpen] = useState(path.length < 2);
  const [newKey, setNewKey] = useState("");
  const t = kind(v);
  const container = t === "object" || t === "array";
  const update = (nv: J | undefined) => set(setIn(root, path, nv));
  return (
    <li className="py-0.5">
      <div className="flex flex-wrap items-center gap-1.5">
        {container ? (
          <button
            type="button"
            aria-expanded={open}
            aria-label={open ? "Collapse" : "Expand"}
            onClick={() => setOpen((o) => !o)}
            className="grid size-6 place-items-center rounded text-muted hover:text-fg"
          >
            <Icon name={open ? "chevron-down" : "chevron-right"} className="size-4" />
          </button>
        ) : (
          <span className="size-6" />
        )}
        {name !== null && (
          <span className="font-mono text-sm text-accent">{String(name)}</span>
        )}
        {container ? (
          <span className="text-xs text-subtle">
            {t === "array"
              ? `[${(v as J[]).length}]`
              : `{${Object.keys(v as object).length}}`}
          </span>
        ) : (
          <Leaf v={v} onChange={(nv) => update(nv)} />
        )}
        {container && <Leaf v={v} onChange={(nv) => update(nv)} />}
        {path.length > 0 && (
          <button
            type="button"
            aria-label="Delete"
            title="Delete"
            onClick={() => update(undefined)}
            className="grid size-6 place-items-center rounded text-muted hover:text-danger"
          >
            <Icon name="x" className="size-3.5" />
          </button>
        )}
      </div>
      {container && open && (
        <ul className="ml-3 border-l border-[var(--line)] pl-3">
          {(t === "array"
            ? (v as J[]).map((x, i) => [i, x] as const)
            : Object.entries(v as { [k: string]: J })
          ).map(([k, x]) => (
            <Node
              key={String(k)}
              name={k}
              v={x}
              path={[...path, k]}
              root={root}
              set={set}
            />
          ))}
          <li className="flex items-center gap-1.5 py-1">
            {t === "object" && (
              <input
                aria-label="New key"
                placeholder="new key"
                value={newKey}
                onChange={(e) => setNewKey(e.target.value)}
                className={`${field} w-32`}
              />
            )}
            <button
              type="button"
              disabled={t === "object" && (!newKey || newKey in (v as object))}
              onClick={() => {
                if (t === "array") update([...(v as J[]), null]);
                else {
                  update({ ...(v as { [k: string]: J }), [newKey]: null });
                  setNewKey("");
                }
              }}
              className="rounded-lg bg-[var(--line)] px-2.5 py-1 text-xs text-muted hover:text-fg disabled:opacity-40"
            >
              + {t === "array" ? "item" : "property"}
            </button>
          </li>
        </ul>
      )}
    </li>
  );
}

/** Visual JSON editor. `value` is the parsed document; every edit returns the whole new document. */
export function JsonTree({
  value,
  onChange,
}: {
  value: unknown;
  onChange: (v: unknown) => void;
}) {
  return (
    <ul className="max-h-[60vh] overflow-auto rounded-2xl bg-[var(--line)] p-3">
      <Node
        name={null}
        v={value as J}
        path={[]}
        root={value as J}
        set={onChange as (n: J) => void}
      />
    </ul>
  );
}
