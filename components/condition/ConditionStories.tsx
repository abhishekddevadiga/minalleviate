import Image from "next/image";
import Stars from "@/components/ui/Stars";
import type { SocialProof, Testimonial } from "@/data/conditionPages";

const sourceLabel: Record<Testimonial["source"], string> = {
  google: "Google review",
  youtube: "YouTube",
  instagram: "Instagram",
};

function PlayIcon({ size = 14 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M8 5v14l11-7z" />
    </svg>
  );
}

/**
 * Condition-specific "Success Stories" — real Google reviews + YouTube/Instagram
 * video testimonials for this body part. Video cards link to the clip when a
 * `url` is present; otherwise they render as a clearly-pending placeholder.
 */
export default function ConditionStories({
  label,
  social,
}: {
  label: string;
  social: SocialProof;
}) {
  return (
    <section className="reveal-section relative overflow-hidden bg-charcoal py-[84px] text-white max-[600px]:py-[58px]">
      <Image src="/images/stories-bg.png" alt="Active life after recovery" fill sizes="100vw" className="object-cover" />
      <div className="absolute inset-0 bg-gradient-to-b from-[rgba(20,20,20,.95)] via-[rgba(20,20,20,.6)] to-[rgba(20,20,20,.62)]" />

      <div className="relative mx-auto max-w-content px-6">
        <div className="mx-auto mb-[50px] max-w-[680px] text-center">
          <div className="font-sans text-[13px] font-medium uppercase tracking-[2.5px] text-[#e6eeed]">
            Success Stories
          </div>
          <h2 className="mt-[10px] font-display text-[44px] font-light italic tracking-[-.2px] text-white max-[600px]:text-[29px]">
            Real {label} Relief. Real Stories.
          </h2>
          <p className="mt-[14px] text-[16.5px] leading-[1.6] text-[#c9c9c4]">
            Real stories from our {label.toLowerCase()} patients at Alleviate - in their own words.
          </p>
        </div>

        <div data-stagger className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {social.testimonials.map((t, i) => {
            const isVideo = t.source !== "google";
            const inner = (
              <>
                <div className="flex items-start justify-end gap-3">
                  <span className="inline-flex items-center gap-[6px] rounded-full bg-white/10 px-[10px] py-[5px] text-[11.5px] font-semibold text-[#e6eeed]">
                    {isVideo && <PlayIcon />}
                    {sourceLabel[t.source]}
                  </span>
                </div>
                <p className="mt-[18px] flex-1 border-t border-white/[.16] pt-[14px] text-[14.5px] leading-[1.6] text-[#e6eeed]">
                  &quot;{t.quote}&quot;
                </p>
                <div className="mt-4 text-lime">
                  <Stars size={16} />
                </div>
                <div className="mt-[6px] font-sans text-[14px] font-medium text-white">{t.name}</div>
                {isVideo && (
                  <div className="mt-3 inline-flex items-center gap-[6px] text-[13px] font-semibold text-lime">
                    <PlayIcon />
                    {t.url ? `Watch on ${sourceLabel[t.source]}` : "Video link pending"}
                  </div>
                )}
              </>
            );

            const cardCls =
              "flex h-full flex-col rounded-[16px] border border-white/[.18] bg-[rgba(18,20,19,.66)] p-7 shadow-[0_20px_44px_rgba(0,0,0,.28)] backdrop-blur-[6px]";

            return t.url ? (
              <a key={i} href={t.url} target="_blank" rel="noopener noreferrer" className={`${cardCls} transition-colors hover:border-lime/50`}>
                {inner}
              </a>
            ) : (
              <div key={i} className={cardCls}>
                {inner}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
