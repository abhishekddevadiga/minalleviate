"use client";

import CallbackBar from "@/restructure-lp/components/landing/CallbackBar";
import ConsultationSection from "@/restructure-lp/components/landing/ConsultationSection";
import { useSectionRef, useVariant } from "./VariantContext";

export type ConsultProps = {
  concernDefault: string;
  /** The record's `callbackPage`: the tracking page of the form's leads. */
  callbackPage: string;
  /** False on the back and neck pages: their first consultation has no ultrasound scan. */
  scanIncluded: boolean;
  hub: boolean;
  includesOverride?: { text: string; img: string; alt: string }[];
};

/**
 * The callback form before the treatments: the visitor has read the hero and
 * the why-us strip and has not been asked for anything yet. An ad landing page
 * shows "Your first consultation", the fee beside a two-step form (call notes
 * of 19 Oct 2026). A hub page keeps the desktop-only CallbackBar, and has no
 * variants. LandingBody draws it only when the record has a `callbackPage`.
 */
export default function ConsultSection({ hub, ...props }: ConsultProps) {
  const variant = useVariant("consult");
  const ref = useSectionRef("consult");
  if (hub) return <CallbackBar concernDefault={props.concernDefault} page={props.callbackPage} />;
  switch (variant) {
    // A new variant is one case here, with `ref` on its root element.
    case "fixed":
      return (
        <ConsultationSection
          ref={ref}
          fixed
          concernDefault={props.concernDefault}
          page={props.callbackPage}
          scanIncluded={props.scanIncluded}
          includesOverride={props.includesOverride}
        />
      );
    default:
      return (
        <ConsultationSection
          ref={ref}
          concernDefault={props.concernDefault}
          page={props.callbackPage}
          scanIncluded={props.scanIncluded}
          includesOverride={props.includesOverride}
        />
      );
  }
}
