"use client";

import { useEffect } from "react";
import { trackEvent } from "@/components/layout/analytics";

/** Counts a visit to the API documentation (only when the visitor agreed to analytics). */
export function DocsViewed() {
  useEffect(() => {
    trackEvent("api_docs_viewed", { page: location.pathname });
  }, []);
  return null;
}
