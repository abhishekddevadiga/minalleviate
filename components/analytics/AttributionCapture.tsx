"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { captureAttribution } from "@/lib/attribution";

/**
 * Captures UTM / click-ID attribution on landing and on each client navigation.
 * Reads window.location directly (no useSearchParams) so it needs no Suspense
 * boundary and never forces pages to render dynamically.
 */
export default function AttributionCapture() {
  const pathname = usePathname();
  useEffect(() => {
    captureAttribution();
  }, [pathname]);
  return null;
}
