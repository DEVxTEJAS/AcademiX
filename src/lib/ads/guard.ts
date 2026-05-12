import { isAdsEnabled, isFreeOnly } from "@/lib/env";

export function shouldShowAdGate(): boolean {
  return isAdsEnabled() && !isFreeOnly();
}
