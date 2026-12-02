import { locations } from "@/restructure-lp/data/locations";
import { branchImages, photoAlt } from "@/restructure-lp/data/branchImages";
import { CLINICS_ID, LP_GOOGLE_RATING } from "@/restructure-lp/data/landing/record";
import { ArrowUpRight } from "@/restructure-lp/components/icons";
import { Photo } from "@/restructure-lp/components/ui/Photo";

import GoogleG from "@/restructure-lp/components/ui/GoogleG";
import { bodyLight, cardLight, eyebrowLight, h2Light, headGap, sectionPad } from "@/restructure-lp/components/ui/tokens";

/**
 * Which frame of each branch's own shoot heads its card, by index into
 * `branchImages(slug).gallery`. The reception with the Alleviate sign in each:
 * a visitor sees the front desk they would walk up to. Picked by eye from the
 * client's photographs (see scripts/build-branch-images.mjs). A branch with a
 * `thumb` (Indiranagar) uses that instead, as the client chose it.
 */
const COVER_FRAME: Record<string, number> = {
  whitefield: 0,
  sadashivanagar: 2,
  jayanagar: 0,
  dasarahalli: 0,
};

/**
 * The five clinics, each linked to its own Google listing. It takes the place
 * of the patient reviews band, at the client's request (call of 13 Oct 2026):
 * the NMC advertising guidelines of 6 Oct 2026 ban patient testimonials
 * (clauses 8.1(v), 8.1(xi)), and a rating a visitor can check at its source
 * is the factual, verifiable kind clause 8.3(i) allows.
 *
 * A clinic's own score and count show when `rating` is set on it in
 * data/locations.ts, read off its Google listing. Without it the card links
 * to the listing and prints no number of its own.
 *
 * Each card shows that branch's own photograph.
 */
export default function ClinicRatings() {
  return (
    // The hub pages' clinic band. The ad landing pages draw ./ClinicMap.tsx in
    // its place. Both carry CLINICS_ID, which the hero's clinic count links to.
    <section id={CLINICS_ID} className={`reveal-section scroll-mt-[150px] bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        <div className="max-w-[760px]">
          <div className={eyebrowLight}>Our clinics</div>
          <h2 className={h2Light}>See our rating on Google</h2>
          <p className={`mt-[18px] ${bodyLight}`}>
            {LP_GOOGLE_RATING}/5 is the average Google rating across our {locations.length} Bengaluru clinics. Open a
            clinic&apos;s Google listing to read its rating and reviews.
          </p>
        </div>

        <ul
          data-stagger
          className={`${headGap} grid grid-cols-5 gap-5 max-[1100px]:grid-cols-3 max-[700px]:grid-cols-2 max-[600px]:gap-3`}
        >
          {locations.map((l) => {
            // No stock fallback: a stock room under a branch's name shows a
            // clinic that is not there. Photo draws a placeholder instead.
            const own = branchImages(l.slug);
            const photo = own?.thumb ?? own?.gallery[COVER_FRAME[l.slug] ?? 0];
            return (
              <li key={l.slug}>
                <a
                  href={l.googleUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={`${cardLight} group flex h-full flex-col overflow-hidden transition-colors hover:border-teal/45`}
                >
                  {/* The gallery frames are 1200x853 and the Indiranagar
                      thumb 450x300. 4:3 keeps the sign in all five. */}
                  <Photo
                    src={photo}
                    alt={photo ? photoAlt(l.slug, photo, `Reception at Alleviate ${l.name}`) : `Alleviate ${l.name}`}
                    className="aspect-[4/3] w-full"
                    imgClassName="transition-transform duration-500 group-hover:scale-[1.04]"
                    sizes="(max-width: 700px) 50vw, (max-width: 1100px) 33vw, 240px"
                  />

                  <div className="flex flex-1 flex-col px-5 pb-[18px] pt-4 max-[600px]:px-3 max-[600px]:pb-[14px] max-[600px]:pt-3">
                    {/* "Sadashivanagar" is the widest name: at 16px it pushed the
                        G out of a two-up phone card. */}
                    <span className="flex items-center gap-2 font-sans text-[16px] font-bold text-azure max-[600px]:gap-[6px] max-[600px]:text-[15px]">
                      <GoogleG size={17} className="shrink-0" />
                      <span className="min-w-0 [overflow-wrap:anywhere]">{l.name}</span>
                    </span>
                    <span className="mt-1 text-[13.5px] leading-[1.45] text-muted">{l.area}</span>
                    {l.rating && (
                      <span className="mt-auto flex flex-wrap items-baseline gap-x-2 gap-y-1 pt-3">
                        <span className="font-sans text-[22px] font-extrabold leading-none text-azure">
                          {l.rating.score}
                          <span className="text-[14px] font-bold text-muted">/5</span>
                        </span>
                        <span className="text-[13px] text-muted">{l.rating.count} ratings</span>
                      </span>
                    )}
                    <span className={`${l.rating ? "mt-3" : "mt-auto pt-3"} inline-flex items-center gap-1 font-sans text-[13.5px] font-bold text-teal group-hover:text-azure`}>
                      Google rating
                      <span className="sr-only"> (opens in a new tab)</span>
                      <ArrowUpRight size={14} />
                    </span>
                  </div>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
