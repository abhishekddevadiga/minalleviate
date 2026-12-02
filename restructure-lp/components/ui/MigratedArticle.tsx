import Placeholder from "@/restructure-lp/components/ui/Placeholder";
import Registration from "@/restructure-lp/components/doctor/Registration";
import Image from "next/image";
import { CheckIcon } from "@/restructure-lp/components/icons";

/**
 * Rendering for pages migrated from the old WordPress site. Both the
 * sub-condition and treatment pages carry the same shape — an optional
 * subheading over prose and bullets, plus an FAQ accordion — so the markup
 * lives here once.
 */

/** An in-body diagram. `width`/`height` are the file's real pixel size. */
export type Figure = { src: string; alt: string; width?: number; height?: number };

export type ArticleSection = {
  /** Absent on the lead section — copy that ran before the first subheading. */
  heading?: string;
  /** The source heading level, present only on a sub-heading. */
  level?: number;
  paragraphs?: string[];
  bullets?: string[];
  /**
   * Figures published under this heading. Rendered in the flow, directly under
   * the copy they illustrate — which is where the source page puts them, and
   * the only place a diagram captioned "Normal Knee" makes sense.
   */
  figures?: Figure[];
  /**
   * The same copy in the order it was published. `paragraphs` and `bullets` are
   * that text split by kind, which loses which list belonged to which lead-in:
   * a section holding "Benefits:" + its list and "Ideal For:" + its list came
   * out as two bare labels followed by one pooled run of items. Rendered from
   * here when present, from the split fields otherwise.
   */
  body?: { t: "p" | "li"; text: string; html?: string }[];
  /**
   * A doctor's SMC/NMR registration, for a section that is a doctor card. An
   * empty string shows the Placeholder (see components/doctor/Registration).
   */
  registration?: string;
  /** A REVIEW Placeholder under the section, for material the client owes. */
  review?: string;
};

export type ArticleFaq = { q: string; a: string; bullets?: string[] };

/**
 * `items` may be plain strings or carry the clinic's own inline markup — the
 * bold lead-in that makes a list item scannable, and links back into the site.
 * The markup is built by inlineHtml() in scripts/lib/wp-extract.mjs, which
 * allows <strong>, <em> and internal <a> and escapes everything else.
 */
type RichItem = string | { text: string; html?: string };
const itemText = (b: RichItem) => (typeof b === "string" ? b : b.text);
const itemHtml = (b: RichItem) => (typeof b === "string" ? undefined : b.html);

function Bullets({ items, size = "base" }: { items: RichItem[]; size?: "base" | "sm" }) {
  const sm = size === "sm";
  return (
    <ul className="flex flex-col gap-[10px]">
      {items.map((b, i) => (
        <li
          key={i}
          className={`flex items-start gap-[10px] leading-[1.65] text-body ${sm ? "text-[15.5px]" : "text-[16px]"}`}
        >
          <span
            className={`mt-[4px] flex shrink-0 items-center justify-center rounded-full bg-mint text-teal ${sm ? "h-[18px] w-[18px]" : "h-5 w-5"}`}
          >
            <CheckIcon size={sm ? 11 : 13} />
          </span>
          {itemHtml(b)
            ? <span className="migrated-copy" dangerouslySetInnerHTML={{ __html: itemHtml(b)! }} />
            : <span>{itemText(b)}</span>}
        </li>
      ))}
    </ul>
  );
}

/**
 * A section's figures.
 *
 * Captions are dropped when every figure in the section carries the same one —
 * which happens when a run of diagrams all sit under a single heading, and eight
 * identical "Interventional Pain Management" captions say nothing the heading
 * above them hasn't. The alt attribute stays either way; it is the caption that
 * is redundant, not the description.
 */
export function Figures({ figures }: { figures: Figure[] }) {
  const captioned = new Set(figures.map((f) => f.alt)).size > 1;
  return (
    <div className="mt-2 flex flex-col gap-5">
      {figures.map((f) => (
        <figure
          key={f.src}
          className="mx-auto w-fit max-w-full overflow-hidden rounded-[16px]"
        >
          {/* Rendered at the file's own dimensions, never inside a fixed box.
              These are anatomy and stage diagrams whose entire content is the
              drawing — a fixed height crops the top off a spine. width/height
              come from the mirrored file, so next/image still reserves the right
              space and nothing shifts on load.

              Capped so a 1024-square diagram doesn't dominate the column, and
              centred because a capped image is narrower than the text. */}
          {f.width && f.height ? (
            <Image
              src={f.src}
              alt={f.alt}
              width={f.width}
              height={f.height}
              sizes="(max-width: 900px) 100vw, 560px"
              // Natural width, capped at the column's comfortable measure and
              // never upscaled: a 480px diagram stretched to fill 1090px is just
              // a blurry 480px diagram. The figure shrink-wraps to match, so a
              // square image doesn't sit in a band of white.
              style={{ width: Math.min(f.width, 560) }}
              className="h-auto max-w-full"
            />
          ) : (
            /* eslint-disable-next-line @next/next/no-img-element */
            <img src={f.src} alt={f.alt} loading="lazy" className="mx-auto h-auto max-w-full" />
          )}
          {/* No caption for a decorative image (empty alt): it printed an
              empty caption box. */}
          {captioned && f.alt && (
            <figcaption className="px-1 pt-2 text-[13px] font-semibold leading-[1.4] text-muted">
              {f.alt}
            </figcaption>
          )}
        </figure>
      ))}
    </div>
  );
}

/**
 * Headings the WordPress originals used for their in-body FAQ block:
 * "FAQ'S", "FAQ's - Low back pain", "FAQs About Chest Pain",
 * "Frequently Asked Questions About Degenerative Disc Disease".
 */
const FAQ_HEADING = /\bfaqs?\b|frequently asked/i;

/**
 * Drop the FAQ block a migrated page carries inside its body copy.
 *
 * Seven of these pages end with an FAQ heading over the answers as plain
 * paragraphs, and migration also lifted the same Q&As into the page's `faqs`.
 * Rendering both prints every answer twice - once headless in the article,
 * then again in the accordion at the foot of the page. The accordion is the
 * one to keep: it carries the questions, and it is what feeds the FAQPage
 * structured data.
 *
 * Removes the matching section and any deeper-level sections nested under it,
 * rather than everything to the end of the body: on every page that has one
 * today the block is last, but a future migration run could put one mid-page,
 * and that must not silently truncate the rest of the article.
 *
 * Only applied when the page actually has an accordion, so a page with the
 * block and no `faqs` keeps its copy rather than losing it.
 */
export function withoutDuplicateFaqSection(
  sections: ArticleSection[],
  faqs?: { q: string }[],
): ArticleSection[] {
  if (!faqs?.length) return sections;
  const i = sections.findIndex((s) => s.heading && FAQ_HEADING.test(s.heading));
  if (i === -1) return sections;
  const level = sections[i].level ?? 2;
  let end = i + 1;
  while (end < sections.length && (sections[end].level ?? 2) > level) end++;
  return [...sections.slice(0, i), ...sections.slice(end)];
}

/**
 * Leaves out a heading that has nothing under it: no text, list or figure of
 * its own, and no sub-section after it.
 *
 * WHY: data/innerConditions.ts is generated, and a clean-up of paragraphs
 * that were copied under the wrong heading left some headings with no text.
 * "Radiating Pain to Hips and Legs" then stood directly over the next
 * chapter. A heading followed by a sub-heading stays: "Causes of Sciatica"
 * has no text either, but the five causes are the sections after it.
 */
export function withoutEmptyHeadings(sections: ArticleSection[]): ArticleSection[] {
  const TOP_LEVEL = 2;
  return sections.filter((s, i) => {
    const hasBody = s.paragraphs?.length || s.bullets?.length || s.body?.length || s.figures?.length;
    if (!s.heading || hasBody) return true;
    const next = sections[i + 1];
    return !!next && (next.level ?? TOP_LEVEL) > TOP_LEVEL;
  });
}

export function ArticleSections({ sections }: { sections: ArticleSection[] }) {
  return (
    <>
      {sections.map((s, i) => (
        <section key={i} className="flex flex-col gap-4">
          {/* A sub-heading is set below the section it sits inside. These pages
              nest three levels deep — "Treatment for Herniated Disc" over
              "Epidural or Transforaminal Injection" over its Purpose and
              Benefits — and setting both at the same size flattens a structure
              the copy depends on to make sense. */}
          {s.heading && (s.level && s.level > 3 ? (
            <h3 className="mt-2 text-[19px] font-bold leading-[1.35] text-azure max-[600px]:text-[17px]">
              {s.heading}
            </h3>
          ) : (
            <h2 className="text-[26px] font-extrabold leading-[1.25] tracking-[-.3px] text-azure max-[600px]:text-[21px]">
              {s.heading}
            </h2>
          ))}
          {s.body?.length ? (
            // Consecutive list items are gathered back into one list, so each
            // run sits under the line that introduced it.
            s.body.reduce<{ t: "p" | "li"; text: string; html?: string }[][]>((runs, x) => {
              const last = runs[runs.length - 1];
              if (last && last[0].t === x.t) last.push(x);
              else runs.push([x]);
              return runs;
            }, []).map((run, j) =>
              run[0].t === "li" ? (
                <Bullets key={j} items={run} />
              ) : (
                run.map((x, k) =>
                  x.html ? (
                    <p
                      key={`${j}-${k}`}
                      className="migrated-copy text-[16.5px] leading-[1.75] text-body"
                      dangerouslySetInnerHTML={{ __html: x.html }}
                    />
                  ) : (
                    <p key={`${j}-${k}`} className="text-[16.5px] leading-[1.75] text-body">{x.text}</p>
                  ),
                )
              ),
            )
          ) : (
            <>
              {s.paragraphs?.map((p, j) => (
                <p key={j} className="text-[16.5px] leading-[1.75] text-body">{p}</p>
              ))}
              {s.bullets?.length ? <Bullets items={s.bullets} /> : null}
            </>
          )}
          {s.figures?.length ? <Figures figures={s.figures} /> : null}
          <Registration value={s.registration} className="text-[15px] leading-[1.5] text-muted" />
          {s.review ? (
            <p>
              <Placeholder label={s.review} />
            </p>
          ) : null}
        </section>
      ))}
    </>
  );
}

/**
 * Native <details> so the answers are in the DOM and expandable without JS —
 * these pages are long-tail search entry points and the copy is the reason
 * anyone lands on them.
 */
export function ArticleFaqs({ faqs, heading = "Frequently asked questions" }: { faqs: ArticleFaq[]; heading?: string }) {
  if (!faqs.length) return null;
  return (
    <section className="border-t border-card-border bg-cream">
      {/* Matches the article body's column above rather than the old centred
          820px, so the FAQ heading lines up with the copy it follows. */}
      <div className="mx-auto max-w-content px-6 py-14 max-[600px]:py-10">
        <h2 className="text-[30px] font-extrabold tracking-[-.5px] text-azure max-[600px]:text-[24px]">
          {heading}
        </h2>
        <div className="mt-8 flex flex-col gap-3">
          {faqs.map((f, i) => (
            <details
              key={i}
              className="group rounded-[14px] border border-card-border bg-white px-6 py-[18px] open:border-teal"
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-[16.5px] font-bold leading-[1.5] text-azure marker:hidden">
                {f.q}
                <span className="mt-[3px] shrink-0 text-[22px] font-light leading-none text-teal transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <div className="mt-3 flex flex-col gap-3 border-t border-card-border pt-3">
                {f.a && <p className="text-[16px] leading-[1.7] text-body">{f.a}</p>}
                {f.bullets?.length ? <Bullets items={f.bullets} size="sm" /> : null}
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/** JSON-LD FAQPage entities for a set of migrated FAQs. */
export function faqJsonLd(faqs: ArticleFaq[]) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: [f.a, ...(f.bullets ?? [])].filter(Boolean).join(" "),
      },
    })),
  };
}
