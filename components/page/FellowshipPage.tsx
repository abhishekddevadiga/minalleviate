import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import { Photo } from "@/components/ui/Photo";
import { fellowshipHero, courseTile } from "@/data/fellowship";
import { ABOUT_HERO, aboutRelated } from "@/data/aboutPage";
import { ArrowUpRight } from "@/components/icons";

/**
 * /fellowship — the choice between the two things we teach.
 *
 * This mirrors the live site, which keeps this URL as a landing page: a tile
 * for the fellowship and a tile for the two-day hands-on course, nothing else.
 * The fellowship's own detail (fees, criteria, curriculum, rotations, faculty)
 * lives at /fellowship/programme/, as it did on WordPress.
 *
 * The source alternates the tiles left/right around their photographs. That is
 * kept, because with only two items a stacked pair of identical cards has
 * nothing to hold the eye. The grid template mirrors along with them so the
 * photo keeps its 380px column on both rows — ordering the children alone left
 * the second photo in the 1fr column, visibly larger than the first.
 */

type Tile = {
  eyebrow: string;
  title: string;
  href: string;
  img: string;
  alt: string;
  /** Photo on the left (false) or the right (true) at desktop width. */
  flip: boolean;
};

const tiles: Tile[] = [
  {
    eyebrow: "Join Alleviate Pain Medicine",
    title: "Fellowship Programme",
    href: "/fellowship/programme/",
    img: fellowshipHero.img,
    alt: "Alleviate Pain Medicine Fellowship Programme",
    flip: false,
  },
  {
    eyebrow: courseTile.eyebrow,
    title: courseTile.title,
    href: courseTile.href,
    img: courseTile.img,
    alt: courseTile.title,
    flip: true,
  },
];

export default function FellowshipPage() {
  return (
    <PageShell
      slug="fellowship"
      heroImage={ABOUT_HERO}
      name="Fellowship"
      eyebrow="Advancing Excellence in Pain Management"
      title="Pain Alleviation Fellowship"
      lead="Train with us in pain medicine, regenerative medicine and spine care - as a fellow, or over two hands-on days."
      ctaHeading={<>Questions about training with <span className="text-lime">Alleviate</span>?</>}
      related={aboutRelated("fellowship")}
    >
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto flex max-w-content flex-col gap-12 px-6 py-[72px] max-[600px]:gap-8 max-[600px]:py-12">
          {tiles.map((t, i) => (
            <Link
              key={t.href}
              href={t.href}
              className={`group grid items-center gap-10 max-[900px]:grid-cols-1 max-[900px]:gap-6 ${
                t.flip
                  ? "grid-cols-[minmax(0,1fr)_minmax(0,380px)]"
                  : "grid-cols-[minmax(0,380px)_minmax(0,1fr)]"
              }`}
            >
              <Photo
                src={t.img}
                alt={t.alt}
                label={t.title}
                className={`h-[260px] w-full rounded-[18px] border border-card-border bg-cream p-3 max-[900px]:h-[200px] ${
                  t.flip ? "order-2 max-[900px]:order-1" : "order-1"
                }`}
                imgClassName="rounded-[12px] transition-transform duration-300 group-hover:scale-[1.03]"
                sizes="(max-width: 900px) 100vw, 380px"
                priority={i === 0}
              />

              <div
                className={`flex items-center gap-6 rounded-[18px] bg-mint px-9 py-8 transition-colors group-hover:bg-mint-2 max-[600px]:px-6 max-[600px]:py-6 ${
                  t.flip ? "order-1 flex-row-reverse max-[900px]:order-2" : "order-2"
                }`}
              >
                <div className="flex-1">
                  <div className="text-[15px] leading-[1.4] text-body">{t.eyebrow}</div>
                  <h2 className="mt-1 text-[26px] font-bold leading-[1.25] text-azure max-[600px]:text-[21px]">
                    {t.title}
                  </h2>
                </div>
                <span className="flex h-[62px] w-[62px] shrink-0 items-center justify-center rounded-full bg-azure text-white transition-transform duration-200 group-hover:scale-105 max-[600px]:h-[48px] max-[600px]:w-[48px]">
                  <ArrowUpRight size={26} />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>
    </PageShell>
  );
}
