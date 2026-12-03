import Image from "next/image";
import Stars from "@/components/ui/Stars";
import LaneLink from "@/components/ui/LaneLink";
import Rich from "@/components/ui/Rich";
import { homeLanes } from "@/data/conversion";
import { home } from "@/data/home";

const { hero } = home;

// Where the patient portraits sit (the pictures themselves are editable:
// hero.patientPhotos, in Sanity or data/local/home.ts). x and size are % of the scatter box's width, y
// is % of its height, so the whole arrangement scales with the column. Every
// circle dodges the middle band where the trust line sits.
//
// The first five are the design's measured scatter; 6-8 fill the top-right and
// bottom corners it left empty. Opacity tracks size on purpose - the big
// foreground faces stay near-solid while the small outer ones sit back into the
// cream, so eight faces read as depth rather than as clutter.
const circleSpots = [
  { x: 40, y: 1, size: 19, opacity: 0.85 },
  { x: 1, y: 15, size: 26, opacity: 0.95 },
  { x: 75, y: 24, size: 15, opacity: 0.7 },
  { x: 14, y: 63, size: 22, opacity: 0.88 },
  { x: 60, y: 69, size: 28, opacity: 0.95 },
  { x: 79, y: 3, size: 13, opacity: 0.6 },
  { x: 2, y: 88, size: 12, opacity: 0.6 },
  { x: 42, y: 84, size: 14, opacity: 0.65 },
];
const patientCircles = hero.patientPhotos.slice(0, circleSpots.length).map((src, i) => ({ src, ...circleSpots[i] }));

// Deliberately not a `reveal-section`: that class starts a section at opacity:0
// until JS adds `is-visible`, which would gate the above-the-fold paint on the
// bundle loading. Below-the-fold sections still animate as before.
export default function Hero() {
  return (
    <section className="relative bg-cream text-azure">
      <div
        data-hero-inner
        className="mx-auto flex max-w-content flex-wrap items-center gap-14 px-6 pb-20 pt-[70px] max-[600px]:gap-8 max-[600px]:pb-12 max-[600px]:pt-[30px]"
      >
        {/* Left column */}
        <div className="min-w-[320px] flex-1 basis-[460px]">
          <div className="inline-flex items-center gap-2 rounded-full border border-card-border bg-white px-[14px] py-[7px] text-[13px] font-semibold tracking-[.4px] text-teal">
            <span className="h-[7px] w-[7px] rounded-full bg-lime" />
            {hero.badge}
          </div>

          <h1 className="mt-[22px] font-sans text-[56px] font-normal leading-[1.06] tracking-[-.2px] max-[600px]:text-[38px]">
            <Rich text={hero.title} accent="accent-word accent-swipe" />
          </h1>

          <p className="mt-[22px] max-w-[520px] text-[19px] leading-[1.6] text-body">
            <Rich text={hero.intro} bold="font-bold text-azure" />
          </p>

          <div className="mt-[26px] inline-flex items-center gap-3 rounded-[12px] border border-card-border bg-white px-4 py-[10px]">
            <Stars size={18} color="#3a8191" />
            <div className="text-[14px] text-body">
              <strong className="font-bold text-azure">{hero.ratingScore}</strong> · {hero.ratingText}
            </div>
          </div>

          <div className="mt-[26px] flex flex-wrap gap-[14px]">
            <LaneLink
              lane="book"
              href={homeLanes.bookHref}
              location="hero"
              page={homeLanes.page}
              className="press rounded-[11px] bg-lime px-7 py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover"
            >
              {hero.primaryCta}
            </LaneLink>
            <a
              href="#conditions"
              className="press rounded-[11px] border-[1.5px] border-azure px-7 py-[15px] font-sans text-[16px] font-bold text-azure hover:bg-teal/[.12]"
            >
              {hero.secondaryCta}
            </a>
          </div>

          {/* The dividers only make sense while the stats sit in a row. Once they
              stack on phones the rule becomes a stray vertical dash that also
              indents items 2 and 3, so it's dropped and the column runs flush
              left. */}
          <div className="mt-10 flex flex-wrap gap-9 max-[600px]:flex-col max-[600px]:items-start max-[600px]:gap-6">
            {hero.stats.map((s, i) => (
              <div key={s.label} className="flex gap-9 max-[600px]:gap-0">
                {i > 0 && <div className="w-px bg-card-border max-[600px]:hidden" />}
                <div>
                  <div className="font-display text-[34px] font-medium text-azure">{s.num}</div>
                  <div className="text-[13.5px] font-semibold text-muted">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right column — patient circles around the trust line. Positions and
            sizes are percentages of the box, so the whole scatter scales down
            with the column instead of needing a second mobile layout. */}
        <div className="relative flex min-w-[300px] flex-1 basis-[380px] items-center">
          <div className="relative mx-auto aspect-[1/1.05] w-full max-w-[500px]">
            <p className="absolute inset-x-[6%] top-1/2 -translate-y-1/2 text-center font-display text-[clamp(22px,2.4vw,32px)] font-medium leading-[1.25] text-azure">
              <Rich text={hero.trustLine} />
            </p>
            {patientCircles.map((c, i) => (
              <div
                key={i}
                // apc-float is the existing bob keyframe (and is already covered
                // by the reduced-motion block). Per-circle delay and duration so
                // they drift out of sync instead of bobbing as one block.
                className="apc-float absolute overflow-hidden rounded-full bg-white ring-4 ring-white shadow-card"
                style={{
                  left: `${c.x}%`,
                  top: `${c.y}%`,
                  width: `${c.size}%`,
                  aspectRatio: "1",
                  // Fading the wrapper takes the white ring and shadow with it,
                  // so a receded circle softens as one piece.
                  opacity: c.opacity,
                  // Delay wraps at four so no circle waits three seconds before
                  // it first moves; pairing it with the three-step duration
                  // gives all eight a distinct rhythm.
                  animationDelay: `${(i % 4) * 0.6}s`,
                  animationDuration: `${4.6 + (i % 3) * 0.9}s`,
                }}
              >
                <Image
                  src={c.src}
                  alt=""
                  aria-hidden
                  width={280}
                  height={280}
                  sizes="160px"
                  priority={i < 2}
                  quality={75}
                  className="h-full w-full object-cover"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
