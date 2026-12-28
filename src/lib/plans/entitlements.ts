/**
 * Single source of truth for what each plan may do. Server routes and UI both read from here.
 * Numbers are defaults; override via env in `resolveEntitlements` if needed.
 */
export type PlanId = "anonymous" | "free" | "pro";

export type Feature = "examAi" | "cvAdvanced" | "documentAi" | "cloudStorage" | "unbrandedExports";

export interface Entitlements {
  plan: PlanId;
  maxFileMb: number;
  maxFilesPerJob: number;
  ocrPagesPerJob: number;
  aiRequestsPerDay: number;
  aiMaxInputChars: number;
  features: Record<Feature, boolean>;
}

export const PLAN_ENTITLEMENTS: Record<PlanId, Entitlements> = {
  anonymous: {
    plan: "anonymous",
    maxFileMb: 25,
    maxFilesPerJob: 20,
    ocrPagesPerJob: 10,
    aiRequestsPerDay: 3,
    aiMaxInputChars: 6_000,
    features: { examAi: true, cvAdvanced: true, documentAi: true, cloudStorage: false, unbrandedExports: false },
  },
  free: {
    plan: "free",
    maxFileMb: 50,
    maxFilesPerJob: 40,
    ocrPagesPerJob: 25,
    aiRequestsPerDay: 15,
    aiMaxInputChars: 12_000,
    features: { examAi: true, cvAdvanced: true, documentAi: true, cloudStorage: true, unbrandedExports: true },
  },
  pro: {
    plan: "pro",
    maxFileMb: 150,
    maxFilesPerJob: 100,
    ocrPagesPerJob: 200,
    aiRequestsPerDay: 200,
    aiMaxInputChars: 48_000,
    features: { examAi: true, cvAdvanced: true, documentAi: true, cloudStorage: true, unbrandedExports: true },
  },
};

export function getEntitlements(plan: PlanId): Entitlements {
  return PLAN_ENTITLEMENTS[plan];
}

export function can(plan: PlanId, feature: Feature): boolean {
  return getEntitlements(plan).features[feature];
}

/** Resolve the effective plan, treating an expired Pro subscription as Free. */
export function effectivePlan(profile: { plan?: string | null; plan_expires_at?: string | null } | null, now = new Date()): PlanId {
  if (!profile) return "anonymous";
  if (profile.plan === "pro") {
    if (!profile.plan_expires_at || new Date(profile.plan_expires_at) > now) return "pro";
  }
  return "free";
}

export type AiFeature = "assistant" | "exam_explain" | "cv_improve" | "edit" | "cv" | "helper" | "ocr";

/** Which entitlement gates each AI feature. */
export const AI_FEATURE_GATE: Record<AiFeature, Feature | null> = {
  assistant: null,
  cv_improve: null,
  exam_explain: "examAi",
  ocr: null,
  edit: null,
  cv: null,
  helper: null,
};

/**
 * The helper robot has its own small allowance, so chatting with it doesn't use up the AI requests of the
 * tools. All AI features share one daily budget, so the robot as a whole is capped too.
 */
export const HELPER_PER_VISITOR_PER_DAY = 10;
export const HELPER_PER_DAY = 150;

/** Where a feature's requests are counted. */
export const usageBucket = (feature: AiFeature) => (feature === "helper" ? "helper" : "ai");

/** Editing sends the whole file, so it gets a larger allowance than a question about a passage. */
export const maxInputChars = (plan: PlanId, feature: AiFeature) =>
  feature === "edit" || feature === "cv" ? Math.min(60_000, getEntitlements(plan).aiMaxInputChars * 4) : getEntitlements(plan).aiMaxInputChars;
