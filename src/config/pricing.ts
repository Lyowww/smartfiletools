import { PLAN_ENTITLEMENTS, type PlanId } from "@/lib/plans/entitlements";

/** Display pricing. Change here; checkout is not wired until a billing provider is configured. */
export interface PlanCard {
  id: Exclude<PlanId, "anonymous">;
  name: string;
  price: string;
  period: string;
  highlight: boolean;
  bullets: string[];
}

const free = PLAN_ENTITLEMENTS.free;
const pro = PLAN_ENTITLEMENTS.pro;

export const PLAN_CARDS: PlanCard[] = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "forever",
    highlight: false,
    bullets: [
      "All PDF tools, OCR and conversions — in your browser",
      `Files up to ${free.maxFileMb} MB`,
      `${free.aiRequestsPerDay} AI requests per day`,
      "CV builder with print-ready export",
      "Practice-test question recognition",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "Coming soon",
    period: "",
    highlight: true,
    bullets: [
      "Everything in Free",
      `Files up to ${pro.maxFileMb} MB, ${pro.ocrPagesPerJob} OCR pages per job`,
      `${pro.aiRequestsPerDay} AI requests per day`,
      "AI explanations for practice-test questions",
      "Advanced CV tools and unbranded exports",
    ],
  },
];
