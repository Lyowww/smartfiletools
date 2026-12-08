/**
 * The models the site uses, best first.
 *
 * DeepSeek V4.1 Flash is paid but very cheap, and scores near the top of the Armenian benchmark ArmBench-LLM
 * (December 2026). The OpenRouter key has a daily spending limit; once it is reached, paid requests are
 * refused and the free models below take over.
 */
const DEEPSEEK = "deepseek/deepseek-v4.1-flash";
const DEEPSEEK_1017 = "deepseek/deepseek-v4.1-flash-1017"; // a later version, cheaper

const ULTRA = "nvidia/nemotron-3-ultra-550b-a55b:free"; // passed every test, ~3 s
const SUPER = "nvidia/nemotron-3.5-super-vl:free"; // nearly as good, faster
const GEMMA_31 = "google/gemma-4-31b-it:free"; // strong with many languages, often busy
const GEMMA_26 = "google/gemma-4-26b-a4b-it:free";
const LIGHTNING = "nvidia/nemotron-3.5-lightning:free"; // weak; only so something answers when the rest are down

export const PAID_MODELS: readonly string[] = [DEEPSEEK, DEEPSEEK_1017];
export const DEFAULT_MODELS = [DEEPSEEK, DEEPSEEK_1017, ULTRA, SUPER, GEMMA_31, GEMMA_26, LIGHTNING];
export const DEFAULT_TRANSLATE_MODELS = [DEEPSEEK, DEEPSEEK_1017, ULTRA, GEMMA_31, SUPER];

/** The built-in list plus extra models from the environment. Extras must be free, so a setting can't add cost. */
export function modelChain(preferred: readonly string[], extra: readonly string[]): string[] {
  return [...new Set([...preferred, ...extra.filter((m) => m.endsWith(":free"))])];
}

/**
 * For paid models: only providers that don't keep or train on the text, and never one that charges far more
 * than the usual price.
 */
export const PAID_PROVIDER_RULES = { data_collection: "deny", max_price: { prompt: 0.5, completion: 1.5 } } as const;
