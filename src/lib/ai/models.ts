/**
 * One model does all the text work: DeepSeek V4.1 Flash. It is cheap and scores near the top of the Armenian
 * benchmark ArmBench-LLM (December 2026). There is no free fallback: when the daily spending limit set on the
 * OpenRouter key is reached, AI stops until it resets.
 */
export const AI_MODEL = "deepseek/deepseek-v4.1-flash";

/** A busy provider or an unusable answer gets more tries with the same model. */
export const AI_ATTEMPTS: readonly string[] = [AI_MODEL, AI_MODEL, AI_MODEL];

/**
 * Reading pictures and solving study questions. Picked in December 2026 on test pages with integrals, a matrix,
 * a diagram and Armenian questions: GPT-6 Luna got all of them right and copied Armenian punctuation exactly;
 * Claude Haiku 5.5 solved them all too. Haiku is the backup, and checks Luna's solutions.
 */
export const VISION_ATTEMPTS: readonly string[] = ["openai/gpt-6-luna", "anthropic/claude-haiku-5.5", "openai/gpt-6-luna"];
export const CHECK_ATTEMPTS: readonly string[] = ["anthropic/claude-haiku-5.5"];

/**
 * Only providers that don't keep or train on the text, and never one that charges far more than the usual
 * price.
 */
export const PROVIDER_RULES = { data_collection: "deny", max_price: { prompt: 0.5, completion: 1.5 } } as const;
