import type { ClassicLandingPage as PageData } from "@/data/landingClassic";
import { classicSite } from "@/data/landingClassic";

import "./classic.css";
import "./carousel.css";
import "./overlays.css";

import { ClassicHeader, ClassicFooter, ClassicHeading } from "./ClassicChrome";
import {
  ClassicHero,
  ClassicKeyFeatures,
  ClassicApproach,
  ClassicContactInfo,
} from "./ClassicSections";
import ClassicTestimonials from "./ClassicTestimonials";
import {
  ClassicProcess,
  ClassicConditions,
  ClassicTreatments,
  ClassicDoctors,
  ClassicAwards,
  ClassicFaqs,
} from "./ClassicSliders";
import ClassicLeadForm from "./ClassicLeadForm";
import { ClassicStickyCta, ClassicExitPopup } from "./ClassicOverlays";

/**
 * A replicated campaign landing page, in the original's section order.
 *
 * All three pages share this one template — they differ only in content, which
 * is why the whole thing takes a single `data` object and there is no per-page
 * branching anywhere below.
 *
 * `.lp-classic` is load-bearing: every ported theme rule is scoped under it, so
 * the wrapper is what keeps this design from leaking into the rest of the site
 * (and the site's own globals.css from leaking in).
 */
/**
 * Each page's condition, in the words of the concern dropdown on the other
 * forms (data/concernOptions.ts), so the CRM sees one value for one condition.
 * The shoulder-and-neck page counts as shoulder, as its new-design page does.
 */
const CONDITION: Record<string, string> = {
  "back-pain": "Back Pain",
  "knee-pain": "Knee Pain",
  "shoulder-and-neck-pain": "Shoulder Pain",
};

export default function ClassicLandingPage({ data }: { data: PageData }) {
  const condition = CONDITION[data.slug] ?? "";
  return (
    <div className="lp-classic">
      <ClassicHeader />
      <ClassicHero hero={data.hero} />

      {/* Intro copy beside the first lead form. Both hero CTAs anchor here. */}
      <section
        className="form_section"
        id="form_section"
        style={{ backgroundImage: "url(/images/lp/form-bg.jpg)" }}
      >
        <div className="container">
          <div className="form_inner">
            <div className="form_left">
              <ClassicHeading pill={data.lead.pill} h2={data.lead.h2} />
              <div className="para_content fs-24">
                <p>{data.lead.para}</p>
              </div>
            </div>
            <div className="form_right">
              <ClassicLeadForm source="lp_hero_form" condition={condition} />
            </div>
          </div>
        </div>
      </section>

      <ClassicKeyFeatures data={data.keyFeatures} />
      <ClassicTestimonials data={data.testimonials} />
      <ClassicApproach data={data.approach} />
      <ClassicProcess data={data.process} />
      <ClassicConditions data={data.conditions} />
      <ClassicTreatments data={data.treatments} />
      <ClassicDoctors data={data.doctors} />
      <ClassicAwards data={data.awards} />
      <ClassicFaqs data={data.faqs} />

      <section
        className="contact_us_section"
        id="contact"
        style={{ backgroundImage: "url(/images/lp/form-bg.jpg)" }}
      >
        <div className="container">
          <ClassicHeading pill={data.contact.pill} h2={data.contact.h2} />
          <div className="contact_us_inner">
            <div className="contact_us_inner_row">
              <div className="contact_us_row">
                <div className="contact_us_form">
                  <ClassicLeadForm source="lp_contact_form" condition={condition} />
                </div>
                <div className="contact_us_right">
                  <div className="contact_us_img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={data.contact.img} alt="" />
                  </div>
                </div>
              </div>
              <ClassicContactInfo
                email={classicSite.email}
                phone={classicSite.phone}
              />
            </div>
          </div>
        </div>
      </section>

      <ClassicFooter blurb={data.footerBlurb} />
      <ClassicStickyCta condition={condition} />
      <ClassicExitPopup />
    </div>
  );
}
