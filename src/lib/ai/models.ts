/**
 * One model does all the AI work: DeepSeek V4.1 Flash. It is cheap and scores near the top of the Armenian
 * benchmark ArmBench-LLM (December 2026). There is no free fallback: when the daily spending limit set on the
 * OpenRouter key is reached, AI stops until it resets.
 */
export const AI_MODEL = "deepseek/deepseek-v4.1-flash";

/** A busy provider or an unusable answer gets more tries with the same model. */
export const AI_ATTEMPTS: readonly string[] = [AI_MODEL, AI_MODEL, AI_MODEL];

/**
 * Only providers that don't keep or train on the text, and never one that charges far more than the usual
 * price.
 */
export const PROVIDER_RULES = { data_collection: "deny", max_price: { prompt: 0.5, completion: 1.5 } } as const;
