import type { Locale } from "@/i18n/config";
import { fmt } from "@/i18n/dictionaries";
import { pairFacts } from "@/lib/convert/pair-facts";
import { pairSlug } from "@/lib/convert/pairs";
import { FORMAT_INFO, MAX_BATCH, type Format } from "@/lib/convert/registry";
import { getEntitlements } from "@/lib/plans/entitlements";
import en from "./en";
import hy from "./hy";
import ru from "./ru";
import type { PairCopy } from "./types";

export const PAIR_COPY: Record<Locale, PairCopy> = { en, hy, ru };

/** Everything on a conversion page that is specific to this source and target. */
export function pairContent(locale: Locale, from: Format, to: Format) {
  const copy = PAIR_COPY[locale];
  const facts = pairFacts(from, to);
  const v = { a: FORMAT_INFO[from].label, b: FORMAT_INFO[to].label, mb: getEntitlements("anonymous").maxFileMb, n: MAX_BATCH };
  return {
    useTitle: fmt(copy.useTitle, v),
    use: copy.use[pairSlug(from, to)]!,
    keptTitle: fmt(copy.keptTitle, v),
    kept: facts.kept.map((id) => fmt(copy.facts[id], v)),
    lostTitle: fmt(copy.lostTitle, v),
    lost: facts.lost.map((id) => fmt(copy.facts[id], v)),
    faq: facts.faq.map((id) => ({ q: fmt(copy.faq[id].q, v), a: fmt(copy.faq[id].a, v) })),
  };
}
