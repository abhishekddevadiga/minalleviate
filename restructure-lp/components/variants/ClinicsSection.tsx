"use client";

import ClinicMap from "@/restructure-lp/components/landing/ClinicMap";
import { useSectionRef, useVariant } from "./VariantContext";

/**
 * The five clinics on a map of the city, with stars and no rating figure and
 * no link out (call notes of 19 Oct 2026), where the patient reviews were.
 * Ad landing pages only: a hub page keeps ClinicRatings, the cards that link
 * to each clinic's Google listing, and LandingBody draws that itself.
 */
export default function ClinicsSection() {
  const variant = useVariant("clinics");
  const ref = useSectionRef("clinics");
  switch (variant) {
    // A new variant is one case here, with `ref` on its root element.
    case "swipe":
      return <ClinicMap ref={ref} swipe />;
    default:
      return <ClinicMap ref={ref} />;
  }
}
