"use client";

import { useEffect } from "react";

export function AnalyticsInit() {
  useEffect(() => {
    const key = process.env.NEXT_PUBLIC_POSTHOG_KEY;
    if (!key) return;
    // PostHog snippet can be added when product analytics is enabled.
    void key;
  }, []);
  return null;
}
