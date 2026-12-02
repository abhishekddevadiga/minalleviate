"use client";

import type { LandingRecord } from "@/restructure-lp/data/landing/record";
import DiagnosisPath from "@/restructure-lp/components/sections/DiagnosisPath";
import DiagnosisSteps from "@/restructure-lp/components/sections/DiagnosisSteps";
import { SectionHead } from "@/restructure-lp/components/landing/parts";
import { sectionPad } from "@/restructure-lp/components/ui/tokens";
import DiagnosisPinned from "./bands/DiagnosisPinned";
import { useSectionRef, useVariant } from "./VariantContext";

export type DiagnosisProps = {
  diagnosis: NonNullable<LandingRecord["diagnosis"]>;
  hub: boolean;
};

/**
 * "Your first visit", the diagnosis steps. LandingBody draws it only when the
 * record has steps, and wraps it in the scroll pop-up on an ad landing page.
 *
 * An ad landing page draws the steps beside a photograph and says what the
 * first visit gives the patient (call of 19 Oct 2026): the diagnosis first,
 * then any treatment. A hub page keeps its path of five, and has no variants.
 *
 * Neither variant runs on a timer, whatever `motion` says: the client called
 * the autoplay here "like a GIF" on a phone. `pinned` is moved by the scroll.
 */
export default function DiagnosisSection({ diagnosis, hub }: DiagnosisProps) {
  const variant = useVariant("diagnosis");
  const ref = useSectionRef("diagnosis");
  return (
    <section ref={ref} id="first-visit" className={`reveal-section scroll-mt-[110px] bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        {hub ? (
          <>
            <SectionHead kicker="Our process" title={diagnosis.title} light />
            <DiagnosisPath steps={diagnosis.steps} />
          </>
        ) : (
          <>
            <SectionHead
              kicker="Your first visit"
              title={diagnosis.title}
              intro="At your first visit, the doctor looks for the cause of your pain before suggesting any treatment. These are the steps."
              light
            />
            {/* A new variant is one case here, under the same heading. */}
            {variant === "pinned" ? <DiagnosisPinned steps={diagnosis.steps} /> : <DiagnosisSteps steps={diagnosis.steps} />}
          </>
        )}
      </div>
    </section>
  );
}
