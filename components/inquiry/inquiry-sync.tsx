"use client";

import { useEffect } from "react";
import { useInquiry } from "@/lib/cart-store";
import type { UnitId } from "@/content/schema";

/**
 * Renders nothing. A buyer's list is saved in their browser and can outlive a
 * catalogue change: a product removed, or a unit it is no longer sold in. A
 * stale unit would be rejected when the list is submitted, so the list is
 * corrected as soon as it loads, on whichever page the buyer lands.
 */
export function InquirySync({ units }: { units: Record<string, readonly UnitId[]> }) {
  const hydrated = useInquiry((s) => s.hydrated);
  const reconcile = useInquiry((s) => s.reconcile);

  useEffect(() => {
    if (hydrated) reconcile(units);
  }, [hydrated, reconcile, units]);

  return null;
}
