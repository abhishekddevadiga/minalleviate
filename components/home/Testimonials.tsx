import GoogleG from "@/components/landing-v2/GoogleG";
import PatientVideos from "@/components/home/PatientVideos";
import { homePatientVideos } from "@/data/homePatientVideos";
import { locations } from "@/data/locations";
import { homeReviews, type HomeReview } from "@/lib/homeTestimonials";
import { frame, headGap, panelDark, sectionY, type } from "@/components/home/tokens";

/*
 * Patients, in their own words (client, 27 Nov 2026). A dark panel. On main
 * it sits between the awards and the clinics, in place of the old video and
 * review bands. On the concept E home it sits between the clinics and
 * "Facts you can check":
 *
 *   ┌ head ─────────────────────────────┬ lead ───────────────┐
 *   ├ clip ─┬ clip ─┬ clip ─┬ the longest review, large       ┤
 *   ├ review ───────┬ review ────────┬ review ───────────────┤
 *   └ each clinic's Google listing ───────────────────────────┘
 *
 * A phone: the clips in a sideways row, then the reviews one under another.
 *
 * Factual only (NMC): every review is shown whole and as written, spelling
 * and all, with the stars the patient gave, the month and the clinic. Only
 * 5-star reviews (lib/homeTestimonials.ts). Nothing on the band adds a
 * result, a number or a before and after. The clips' cards say who and which
 * pain, and nothing more (data/homePatientVideos.ts).
 */

const linkCls =
  "inline-flex min-h-[44px] items-center gap-2 font-sans text-[14px] font-bold text-[#f7f5f0] underline decoration-[#f7f5f0]/30 underline-offset-[5px] hover:decoration-[#f7f5f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2fba4]";

function Stars({ n }: { n: number }) {
  return (
    <span className="inline-flex items-center gap-[2px]" role="img" aria-label={`${n} out of 5 stars`}>
      {Array.from({ length: 5 }, (_, i) => (
        <svg key={i} width="15" height="15" viewBox="0 0 20 20" aria-hidden fill={i < n ? "#FBBC05" : "#f7f5f0"} fillOpacity={i < n ? 1 : 0.25}>
          <path d="M10 1.6l2.5 5.3 5.8.7-4.3 4 1.1 5.7L10 14.5l-5.1 2.8 1.1-5.7-4.3-4 5.8-.7z" />
        </svg>
      ))}
    </span>
  );
}

function Review({ r, wide = false }: { r: HomeReview; wide?: boolean }) {
  return (
    <figure
      data-review={r.id}
      className={`flex h-full flex-col rounded-[20px] bg-[#1d3c49] ${wide ? "p-6 min-[768px]:p-8" : "p-6"}`}
    >
      <Stars n={r.rating} />
      {/* The text as the patient wrote it, line breaks kept. No quote marks
          added: the card is the quote. */}
      <blockquote
        className={`mt-4 flex-1 whitespace-pre-line font-sans text-[#f7f5f0] ${
          wide
            ? "text-[clamp(17px,calc(.5vw_+_14px),21px)] font-medium leading-[1.5] tracking-[-.01em]"
            : "text-[15.5px] leading-[1.6]"
        }`}
      >
        {r.text}
      </blockquote>
      <figcaption className="mt-6 flex items-center gap-3 border-t border-[#e3eeea]/[.12] pt-5">
        <span aria-hidden className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#e3eeea] font-sans text-[16px] font-bold text-[#234654]">
          {r.name.charAt(0).toUpperCase()}
        </span>
        <span className="min-w-0">
          <span className="block truncate font-sans text-[15px] font-bold text-[#f7f5f0]">{r.name}</span>
          <span className="mt-[2px] block font-sans text-[13px] font-medium tabular-nums text-[#a9c0c6]">
            {[r.clinic, r.month].filter(Boolean).join(", ")}
          </span>
        </span>
        {r.googleUrl ? (
          <a
            href={r.googleUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Google reviews of the ${r.clinic} clinic (opens in a new tab)`}
            className="ml-auto flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#f7f5f0] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d2fba4]"
          >
            <GoogleG size={18} />
          </a>
        ) : null}
      </figcaption>
    </figure>
  );
}

export default function Testimonials() {
  const reviews = homeReviews();
  if (reviews.length === 0 && homePatientVideos.length === 0) return null;
  // The longest review takes the wide card beside the clips: its height
  // matches theirs best, and the short ones make an even row.
  const wide = reviews.reduce<HomeReview | null>((a, r) => (!a || r.text.length > a.text.length ? r : a), null);
  const rest = reviews.filter((r) => r !== wide);

  return (
    <section
      data-testid="home-testimonials"
      aria-labelledby="e-patients-title"
      // WHY the bottom margin: on main the next band (the clinics) is cream
      // from its first pixel, so the panel would sit flush on it. The same
      // inset as the sides (12, 8 on a phone) frames it on white.
      className={`${panelDark} mb-3 max-[900px]:mb-2`}
    >
      <div className={`${frame} ${sectionY}`}>
        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-4">
          <h2 id="e-patients-title" className={`${type.h2} max-w-[640px] text-[#f7f5f0]`}>
            Patients, in their own words.
          </h2>
          <p className={`${type.lead} text-[#a9c0c6]`}>
            Five-star Google reviews, shown whole and as written, and patients on video.
          </p>
        </div>

        <div className={`${headGap} grid grid-cols-1 gap-3 min-[1024px]:grid-cols-12`}>
          <div className="min-[1024px]:col-span-7">
            <PatientVideos videos={homePatientVideos} />
          </div>
          {wide ? (
            <div className="min-[1024px]:col-span-5">
              <Review r={wide} wide />
            </div>
          ) : null}
          {rest.length ? (
            <ul className="grid grid-cols-1 gap-3 min-[1024px]:col-span-12 min-[1024px]:grid-cols-3">
              {rest.map((r) => (
                <li key={r.id}>
                  <Review r={r} />
                </li>
              ))}
            </ul>
          ) : null}
        </div>

        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-1">
          <p className="inline-flex items-center gap-2 font-sans text-[14px] font-medium text-[#a9c0c6]">
            <GoogleG size={16} />
            Every review, on each clinic&apos;s Google listing:
          </p>
          <ul className="flex flex-wrap gap-x-5">
            {locations.map((l) => (
              <li key={l.slug}>
                <a href={l.googleUrl} target="_blank" rel="noopener noreferrer" className={linkCls}>
                  {l.name}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
