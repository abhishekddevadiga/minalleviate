import Image from "next/image";
import { home } from "@/data/home";
import bigfm from "@/public/images/press-bigfm.png";
import timesGroup from "@/public/images/press-timesgroup.png";
import timesOfIndia from "@/public/images/press-timesofindia.png";

/**
 * "As Featured In" — the awarding bodies behind the recognitions in
 * data/awards.ts, as logos. Replaces the old green-tick credibility strip in the
 * same slot (dark band directly under the hero).
 *
 * ponytail: heights are set per logo, not one shared height. These wordmarks
 * have wildly different aspect ratios (Times of India is 14:1, Big FM is 1:1) —
 * a single height makes one a billboard and the other a stamp.
 *
 * Millennium Brilliance is a text lockup, not an image: the only file we have is
 * a gold promo graphic that can't be reduced to mono. Swap in an <Image> here if
 * a proper logo ever arrives.
 */
const logos = [
  { src: bigfm, alt: "Big FM", h: 42 },
  { src: timesGroup, alt: "The Times Group", h: 32 },
  { src: timesOfIndia, alt: "The Times of India", h: 14 },
];

export default function FeaturedIn() {
  return (
    <div className="bg-ink">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-center gap-x-[52px] gap-y-6 px-6 py-[22px] max-[600px]:gap-x-8">
        <span className="font-sans text-[12px] font-bold uppercase tracking-[2.5px] text-footer max-[600px]:w-full max-[600px]:text-center">
          {home.featuredIn.label}
        </span>
        <span className="font-display text-[17px] font-medium tracking-[.2px] text-white/90">
          {home.featuredIn.award}
        </span>
        {logos.map((l) => (
          <Image
            key={l.alt}
            src={l.src}
            alt={l.alt}
            sizes="240px"
            style={{ height: l.h }}
            className="w-auto grayscale opacity-90"
          />
        ))}
      </div>
    </div>
  );
}
