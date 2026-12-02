import Image from "next/image";
import { reviews as siteQuotes } from "@/data/reviews";
import Stars from "@/components/ui/Stars";
import { PersonIcon, LongArrowRight } from "@/components/icons";

/** A review as the band draws it: the patient's name and their own words. */
type Item = { name: string; text: string };

/**
 * `items` are reviews picked on the server from the master sheet
 * (lib/pageReviews.ts). Without them the band falls back to the three site
 * quotes, which the pages that do not pick their own still use.
 * `heading` / `intro` let a condition page name its own condition.
 */
export default function Reviews({
  items,
  heading = "Real Relief. Real Stories.",
  intro = "Hear from patients who found lasting relief and regained mobility - without surgery.",
}: {
  items?: Item[];
  heading?: string;
  intro?: string;
}) {
  const reviews: Item[] = items?.length ? items : siteQuotes;
  return (
    <section data-testid="patient-reviews" className="reveal-section relative overflow-hidden bg-charcoal py-[84px] text-white max-[600px]:py-[58px]">
      <Image
        src="/images/stories-bg.png"
        alt="Active life after recovery"
        fill
        sizes="100vw"
        className="object-cover"
      />
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(20,20,20,.95)] via-[rgba(20,20,20,.6)] to-[rgba(20,20,20,.62)]" />

      <div className="relative mx-auto max-w-content px-6">
        <div className="mx-auto mb-[50px] max-w-[640px] text-center">
          <div className="font-sans text-[13px] font-medium uppercase tracking-[2.5px] text-[#e6eeed]">
            Success Stories
          </div>
          <h2 className="mt-[10px] font-display text-[44px] font-light italic tracking-[-.2px] text-white max-[600px]:text-[29px]">
            {heading}
          </h2>
          <p className="mt-[14px] text-[16.5px] leading-[1.6] text-[#c9c9c4]">
            {intro}
          </p>
        </div>

        <div
          data-stagger
          className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
        >
          {reviews.map((r) => (
            <div
              key={r.name}
              className="flex h-full flex-col rounded-[16px] border border-white/[.18] bg-[rgba(18,20,19,.66)] p-7 shadow-[0_20px_44px_rgba(0,0,0,.28)] backdrop-blur-[6px]"
            >
              <div className="flex items-start justify-end gap-3">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-lime">
                  <PersonIcon size={26} color="#234654" />
                </span>
              </div>
              <div className="mt-[22px] flex flex-1 gap-[14px]">
                <LongArrowRight size={18} className="mt-[3px] shrink-0 text-[#9a9a94]" />
                <div className="flex flex-1 flex-col">
                  <p className="flex-1 border-t border-white/[.16] pt-[14px] text-[14.5px] leading-[1.6] text-[#e6eeed]">
                    &quot;{r.text}&quot;
                  </p>
                  <div className="mt-4 text-lime">
                    <Stars size={16} />
                  </div>
                  <div className="mt-[6px] font-sans text-[14px] font-medium text-white">{r.name}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
