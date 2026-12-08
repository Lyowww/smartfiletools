import type { Locale } from "../config";
import en from "./en";
import hy from "./hy";
import ru from "./ru";
import type { DevSection, DevStrings } from "./types";

export type { DevSection, DevStrings };
export const DEV_SECTIONS: readonly DevSection[] = ["pdf", "data", "cv", "mcp", "widgets"];
const ALL: Record<Locale, DevStrings> = { en, hy, ru };
export const devStrings = (locale: Locale): DevStrings => ALL[locale];
