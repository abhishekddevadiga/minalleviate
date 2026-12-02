import type { Metadata } from "next";
import Image from "next/image";
import PageShell from "@/components/page/PageShell";
import NabhTile from "@/components/ui/NabhTile";
import AwardVideo from "@/components/awards/AwardVideo";
import { awards } from "@/data/awards";
import { ABOUT_HERO, aboutRelated } from "@/data/aboutPage";

function TrophyIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M6 4h12v4a6 6 0 0 1-12 0V4z" />
      <path d="M6 6H4a2 2 0 0 0 0 4h2M18 6h2a2 2 0 0 1 0 4h-2M9 20h6M12 14v6" />
    </svg>
  );
}

export const metadata: Metadata = {
  title: "Awards & Recognition | Alleviate Pain Clinic",
  description:
    "Awards and recognition earned by Alleviate Pain Clinic - including the Millennium Brilliance Award, Big FM Health Excellence Award and Times 40 Under 40 - for excellence in non-surgical pain management.",
};

/**
 * /awards — one full-width row per award, alternating side.
 *
 * This was a two-column card grid carrying a single-sentence blurb each. The
 * live page gives every award two to four paragraphs naming who presented it
 * and who accepted it (Malaika Arora, Anupam Kher, the Karnataka Agriculture
 * Minister), and that is the substance people come to an awards page for — it
 * does not fit a card. Full-width rows give the narrative room and let the
 * ceremony photography run large enough to read.
 *
 * Alternating the image side stops five stacked rows reading as a list.
 */
export default function AwardsPage() {
  return (
    <PageShell
      slug="awards"
      heroImage={ABOUT_HERO}
      name="Awards"
      eyebrow="Awards & Recognition"
      title="Distinguished in pain management"
      lead={
        <>
          National recognition for our work in non-surgical, interventional pain care - and
          for a team committed to giving patients their{" "}
          <span className="font-semibold text-lime">quality of life</span> back.
        </>
      }
      heroBelow={<NabhTile />}
      ctaHeading={<>Experience <span className="text-lime">award-winning</span> pain care</>}
      related={aboutRelated("awards")}
      showReviews={false}
    >
      <div className="border-t border-card-border">
        {awards.map((a, i) => {
          const flip = i % 2 === 1;
          return (
            <section
              key={a.title}
              className={`border-b border-card-border ${i % 2 === 0 ? "bg-white" : "bg-cream"}`}
            >
              <div className="mx-auto grid max-w-content grid-cols-2 items-center gap-14 px-6 py-[72px] max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:py-12">
                {/* Media. `order` flips the column on desktop only — on one
                    column the image always leads, which is the reading order. */}
                <div className={flip ? "max-[900px]:order-1 order-2" : "order-1"}>
                  {a.youtube ? (
                    <div className="overflow-hidden rounded-[18px] shadow-card-sm">
                      <AwardVideo youtube={a.youtube} title={a.title} />
                    </div>
                  ) : a.img ? (
                    <div className="relative aspect-[4/3] overflow-hidden rounded-[18px] border border-card-border bg-white">
                      <Image
                        src={a.img}
                        alt={`${a.title} - Alleviate Pain Clinic`}
                        fill
                        // Award art is a poster or press clipping, not a photo —
                        // contain it so headlines and citations never crop.
                        className="object-contain p-3"
                        sizes="(max-width:900px) 100vw, 560px"
                      />
                    </div>
                  ) : null}
                </div>

                <div className={flip ? "max-[900px]:order-2 order-1" : "order-2"}>
                  <div className="flex items-start gap-4">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[13px] bg-mint text-azure">
                      <TrophyIcon size={24} />
                    </div>
                    <div>
                      <h2 className="text-[26px] font-light leading-[1.2] text-azure max-[600px]:text-[22px]">
                        {a.title}
                      </h2>
                      <p className="mt-[6px] text-[13px] font-bold uppercase tracking-[1.4px] text-teal">
                        {[a.org, a.year].filter(Boolean).join(" · ")}
                      </p>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col gap-4">
                    {(a.story ?? [a.blurb]).map((para) => (
                      <p key={para.slice(0, 40)} className="text-[15.5px] leading-[1.7] text-body">
                        {para}
                      </p>
                    ))}
                  </div>

                  {a.received && (
                    <p className="mt-6 border-t border-card-border pt-4 text-[14px] font-semibold text-muted">
                      {a.received}
                    </p>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </PageShell>
  );
}
