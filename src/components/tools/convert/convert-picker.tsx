"use client";

import { useId, useState } from "react";
import { Icon } from "@/components/ui/icon";
import { Select } from "@/components/ui/primitives";
import { fmt } from "@/i18n/dictionaries";
import { designStrings } from "@/i18n/design-pages";
import { useLocale } from "@/i18n/provider";
import { ALL_FORMATS, availableTargets, CONVERSIONS, FORMAT_INFO, type Format } from "@/lib/convert/registry";
import { ConverterTool } from "../converter-tool";

const SOURCES = ALL_FORMATS.filter((f) => CONVERSIONS.some((c) => c.from === f));

/** "From → To" above the converter. Left on "Any file", the converter detects the format itself. */
export function ConvertPicker() {
  const locale = useLocale();
  const s = designStrings(locale).convert;
  const ids = { from: useId(), to: useId() };
  const [from, setFrom] = useState<Format | "">("");
  const [to, setTo] = useState<Format | "">("");
  const targets = from ? availableTargets(from) : [];

  return (
    <div className="glass-strong space-y-5 rounded-[28px] p-4 sm:p-6">
      <div className="flex flex-wrap items-end gap-3">
        <div className="w-full space-y-1.5 sm:w-48">
          <label htmlFor={ids.from} className="block text-xs text-subtle">{s.from}</label>
          <Select id={ids.from} value={from} onChange={(e) => { setFrom(e.target.value as Format | ""); setTo(""); }}>
            <option value="">{s.any}</option>
            {SOURCES.map((f) => (
              <option key={f} value={f}>{FORMAT_INFO[f].label}</option>
            ))}
          </Select>
        </div>
        <span aria-hidden className="hidden h-11 items-center text-subtle sm:flex">
          <Icon name="arrow-right" className="size-5" />
        </span>
        <div className="w-full space-y-1.5 sm:w-48">
          <label htmlFor={ids.to} className="block text-xs text-subtle">{s.to}</label>
          <Select id={ids.to} value={to} disabled={!from} onChange={(e) => setTo(e.target.value as Format | "")}>
            <option value="">{s.choose}</option>
            {targets.map((f) => (
              <option key={f} value={f}>{FORMAT_INFO[f].label}</option>
            ))}
          </Select>
        </div>
        <p className="text-xs text-subtle sm:ml-auto sm:pb-3">{fmt(s.count, { n: CONVERSIONS.length })}</p>
      </div>
      {/* A new source format starts the converter afresh. */}
      <ConverterTool key={`${from}-${to}`} fixedFrom={from || undefined} fixedTo={to || undefined} />
    </div>
  );
}
