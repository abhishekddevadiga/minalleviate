import type { ReactNode } from "react";
import type { Faq } from "@/restructure-lp/data/conditionPages";
import FaqRows from "@/restructure-lp/components/sections/FaqRows";
import { faqJsonLd } from "@/restructure-lp/components/ui/MigratedArticle";
import { eyebrowLight, h2Light, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";

/**
 * The band this draws on when the caller does not say: cream at the v2 rhythm,
 * with a hairline on top to part it from a cream band above.
 */
const DEFAULT_BAND = `border-t border-card-border bg-cream ${sectionPad}`;

/**
 * The FAQ band, from the client's mock-up: the heading on the left, the
 * questions as cards on the right. One column on a phone.
 *
 * One component for the home page and the v2 condition template.
 *
 * No phone number and no call button in the left column. They were removed on
 * purpose: the closing card directly below carries the call link. Do not add
 * them back here.
 */
export default function FaqBand({
  items,
  kicker = "Anything else?",
  title = (
    <>
      {/* The space is for whoever reads the text, not the layout: without
          it the heading's text was "Frequentlyasked questions". */}
      Frequently{" "}
      <br />
      asked questions
    </>
  ),
  intro = "Can't see your question? Call the clinic and a specialist will answer it directly.",
  jsonLd = false,
  band = DEFAULT_BAND,
}: {
  items: Faq[];
  kicker?: string;
  /** A node, because the mock-up breaks the default after its first word. */
  title?: ReactNode;
  intro?: string;
  /**
   * Emit FAQPage structured data. For indexable pages only: a noindex ad
   * landing page repeats the canonical page's questions and must not claim them.
   */
  jsonLd?: boolean;
  /** Background, border and vertical padding of the band. */
  band?: string;
}) {
  return (
    <section className={`reveal-section ${band}`}>
      <div className="mx-auto grid max-w-content grid-cols-[320px_1fr] gap-x-[72px] px-6 max-[900px]:grid-cols-1 max-[900px]:gap-y-8">
        <div>
          <div className={eyebrowLight}>{kicker}</div>
          <h2 className={h2Light}>{title}</h2>
          <p className={`mt-4 text-[15.5px] leading-[1.65] ${mutedLight}`}>{intro}</p>
        </div>
        {/* The full list. A scroll box with a fade cut the last row and
            read as the end of the list (review V13). */}
        <FaqRows items={items} />
      </div>
      {jsonLd && (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd(items)) }} />
      )}
    </section>
  );
}
