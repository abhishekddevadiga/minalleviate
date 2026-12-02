import { site } from "@/restructure-lp/data/site";
import type { LaneConfig } from "@/restructure-lp/data/conversion";
import type { ComparisonRow, ConsultOffer } from "@/restructure-lp/data/conversionContent";
import type { DiagnosisStep, Faq, VideoTestimonial, Warning } from "@/restructure-lp/data/conditionPages";
import type { Doctor } from "@/restructure-lp/data/doctors";
import type { VariantChoice } from "@/restructure-lp/components/variants/variants";

/**
 * The content of one page in the v2 design — the layout the client approved on
 * /lp-shoulder-v2/. components/landing/LandingBody.tsx draws it; read the
 * "how to add a condition" note at the top of that file first.
 *
 * Plain data only: strings, numbers, booleans, arrays. No JSX and no functions,
 * so a record can be built on the server and handed to any component.
 *
 * Every `icon` is the inner markup of a 24x24 stroke icon, as
 * components/icons.tsx `PathIcon` takes it, e.g. '<circle cx="12" cy="12" r="9"/>'.
 *
 * Every band except the hero is optional. Leave its field out and the template
 * skips the band. The bands alternate white and cream in a fixed order, so
 * leaving one out can put two bands of one colour together — look at the page.
 *
 * No patient voices: no reviews, no patient videos, no patient quote, no
 * count of patients treated. The NMC advertising guidelines of 6 Oct 2026 ban
 * them (clauses 8.1(iii), 8.1(v), 8.1(xi)), and the client had them taken off
 * these pages on 13 Oct 2026. Do not add a field for one back.
 */
export type LandingRecord = {
  /** Tracking `page` of every Call / WhatsApp link, and the WhatsApp opener. */
  lanes: LaneConfig;
  /** Preselected concern in every booking form the page opens. */
  concernDefault: string;

  hero: {
    eyebrow: string;
    /** The hook, in azure. Bind a last word with   if it strands alone. */
    h1Lead: string;
    /** The promise, in teal, on its own line. */
    h1Accent: string;
    /** Desktop only. The phone hero has no room for it. */
    sub: string;
    photo: {
      /** About 1.17:1, subject on the right. Drawn at 560px wide. */
      desktop: string;
      /**
       * Tailwind classes that place the desktop photo, e.g. an object-position.
       * For a wide banner used uncropped: the box shows about a third of its
       * width, and this says which third. A file cut to 1.17:1 needs none.
       */
      desktopClass?: string;
      /** Portrait. Held to the right 74% of a 520px-tall band. */
      phone: string;
      /** Tailwind classes that place the phone photo, e.g. an object-position. */
      phoneClass?: string;
      alt: string;
    };
    /**
     * The cards that float over the photo. Three fit: the template has three
     * positions on the desktop photo and uses them in order. A fourth card
     * needs its own `pos`.
     */
    chips: LandingChip[];
    /** The figures under the hero. See `standardHeroStats`. */
    stats: LandingStat[];
  };

  /** The short reassurance strip under the hero. Four reads best. */
  whyUs?: LandingPoint[];
  /**
   * Hub pages. The symptom tick list under the strip: "is this what I have?".
   * The same interactive list the inner pages show (SymptomMatcher).
   * `resultLead` is the line a visitor reads once three or more are ticked.
   */
  symptoms?: { eyebrow: string; title: string; intro?: string; items: string[]; resultLead: string };
  /**
   * Hub pages. The "Understanding ... Anatomy" explainer of the canonical
   * page: its text and its labelled diagram. `bullets` or `paragraphs`, as the
   * page has them. The band is drawn after the first consultation.
   */
  anatomy?: { eyebrow: string; title: string; bullets?: string[]; paragraphs?: string[]; img?: string; alt: string };
  /**
   * Hub pages. "Your First Consultation", straight after the symptoms: it
   * answers "what happens when I come in?". The block the inner pages show.
   */
  consult?: ConsultOffer;
  /**
   * Shows the one-row callback form (desktop only) and names the page in the
   * lead it sends, e.g. "lp_shoulder_v2". Leave out to drop the form.
   */
  callbackPage?: string;
  /** Per-page includes override for the consultation section */
  consultIncludes?: { text: string; img: string; alt: string }[];
  /**
   * The treatment cards. They wrap, three to a row, short row centred. All
   * with a photograph, or all without: see `LandingTreatment.img`.
   */
  treatments?: { title: string; items: LandingTreatment[] };
  /**
   * "Is this you?" — the condition cards. Three to a row, four when there are four.
   * `more` is a row of links under the cards: the hub's inner pages that no
   * card links to, so every inner page stays one click from its hub.
   */
  conditions?: { title: string; intro?: string; items: LandingCondition[]; more?: LandingPageLink[] };
  /** The numbered diagnosis path. Laid out for five steps. */
  diagnosis?: { title: string; steps: DiagnosisStep[] };
  /** The non-surgical vs surgery table. Pass `comparisonRows` for the shared one. */
  comparison?: ComparisonRow[];
  /** The red-flag band. "Doctor" or "Specialist" in `title` takes the clay accent. */
  warnings?: { title: string; items: Warning[] };
  /** Four to a row, short row centred. */
  doctors?: LandingDoctor[];
  /**
   * The doctors' educational clips, under the doctors (an ad landing page
   * only). Built by `adSafeVideos`: no clip whose title the ads would flag.
   */
  doctorVideos?: VideoTestimonial[];
  /**
   * Section designs that differ from LIVE_CHOICE (components/variants/
   * variants.ts) on this page alone. The -treatment pages set `doctors: "grid"`
   * (restructure-lp/pages.ts). Read on a compare page only.
   */
  variants?: Partial<VariantChoice>;
  /** The clinic's awards band (data/awards.ts). The same on every page. */
  awards?: boolean;
  faqs?: Faq[];
  /** Emit FAQPage structured data. Indexable pages only, never an ad landing page. */
  faqJsonLd?: boolean;
  /** The lime closing card. `sub` is the line under its heading. */
  closing?: { sub: string };
  /** Hub pages. Blog posts about the condition, as a short list under the closing card. */
  reading?: (LandingPageLink & { img?: string; category: string })[];
  /**
   * Set on a condition hub page: an indexable page between the sitewide Header
   * and Footer. It keeps the tracking contract the hub's old layout had. The
   * closing card's book action is a link to `lanes.bookHref` and the card
   * reports as `final_cta`, with the WhatsApp lane. Every callback popup
   * reports `lanes.page` as its page, where an ad landing page's popups report
   * the URL path. The awards band is the compact one.
   */
  hub?: boolean;
};

/** A link to another page of the site. `href` is a site path with both slashes. */
export type LandingPageLink = { name: string; href: string };

export type LandingChip = {
  title: string;
  text: string;
  icon: string;
  /** Tailwind position on the desktop photo. Only for a chip past the third. */
  pos?: string;
};

export type LandingStat = {
  value: string;
  /** Set smaller after the value, e.g. "/5". */
  suffix?: string;
  label: string;
  icon: string;
  /** Draw Google's four-colour G with the figure, in place of `icon`. */
  google?: boolean;
  /** Make the figure a link, e.g. to the clinic map. */
  href?: string;
};

export type LandingPoint = { title: string; text: string; icon: string };

export type LandingTreatment = {
  title: string;
  text: string;
  /** Rides the corner of the photo. Heads the card when the row has no photographs. */
  icon: string;
  /**
   * Square, 800px. The row shows its photographs only when every card has
   * one. If one is missing, every card of the row is a text card.
   */
  img?: string;
  /** What the photograph shows. The card's title is read out when absent. */
  alt?: string;
  /** Crop to fill the square. Default is to show the whole frame. */
  cover?: boolean;
  /** A caption across the foot of the photo. */
  note?: string;
  /** Hub pages. The treatment's own page: the card's title links to it. */
  href?: string;
  /**
   * Hub pages. A therapy the doctors have not confirmed for promotion
   * (`UNCONFIRMED_THERAPY_LABELS` in data/conversionContent.ts). The band shows
   * a review marker that names it.
   */
  unconfirmed?: boolean;
};

export type LandingCondition = {
  name: string;
  /** About 2:1, 380px tall or more. A labelled placeholder is drawn when absent. */
  img?: string;
  /** Tailwind object-position for the crop, e.g. "object-[71%_50%]". */
  pos?: string;
  /**
   * The symptoms a visitor would recognise. Three reads best. Leave it out
   * when there is no source for them: the card then shows `desc` alone.
   */
  signs?: string[];
  /** One line under the symptoms. */
  desc: string;
  /** Hub pages. The condition's inner page: the whole card links to it. */
  href?: string;
};

export type LandingDoctor = Pick<Doctor, "slug" | "name" | "quals" | "img" | "tile" | "registration">;

/**
 * The clinic-wide Google rating, out of 5, with no stars drawn and no review
 * count. "4.8" at the client's request of 18 Oct 2026. It was "4.7" from the
 * call of 13 Oct 2026.
 *
 * The client's own figure, not one this repo can derive. The review export in
 * data/reviews/master.json averages 4.745 over 932 reviews, and the five
 * branch ratings in data/locations.ts (14 Oct 2026) average 4.74. NMC clause
 * 8.3(i) allows only factual, verifiable figures, so check it against the
 * five Google listings before each launch.
 *
 * The landing pages no longer show it (call notes of 19 Oct 2026): the hero
 * gives the year the clinic opened, and the clinic map draws stars. The home,
 * contact and inner pages still do.
 */
export const LP_GOOGLE_RATING = "4.8";

/** The id of the clinic map band (components/landing/ClinicMap.tsx). */
export const CLINICS_ID = "our-clinics";

/**
 * The year the first clinic opened. The client's figure, given on the call
 * whose notes reached us on 19 Oct 2026, to replace the Google rating in the
 * hero. A year, not a count of years: NMC clause 8.1(iii) rules out claims of
 * experience. The blog archive also starts in July 2019.
 */
export const ESTABLISHED = "2019";

/**
 * The two figures every page in this design shows under its hero: the year
 * the clinic opened and the number of clinics.
 */
export function standardHeroStats(): LandingStat[] {
  return [
    {
      value: ESTABLISHED,
      label: "Established",
      icon: '<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    },
    {
      value: `${site.clinicList.length}`,
      label: "Bengaluru clinics",
      icon: '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>',
      href: `#${CLINICS_ID}`,
    },
  ];
}
