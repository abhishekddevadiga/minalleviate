import type { ReactNode } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import FloatingCall from "@/components/ui/FloatingCall";
import LaneLink from "@/components/ui/LaneLink";
import Reviews from "@/components/home/Reviews";
import HeroBanner from "@/components/ui/HeroBanner";
import { mainNav } from "@/data/nav";
import { pageLanes } from "@/data/conversion";
import { ArrowUpRight } from "@/components/icons";

export type RelatedLink = { href: string; label: string; note?: string };

/**
 * Chrome for the rebuilt About-family pages — header, the azure hero band, the
 * closing CTA, the reviews strip and the footer.
 *
 * These five pages each have their own body (founder cards, video reels, a fees
 * table), so they can't share MigratedPage's prose renderer. What they *can*
 * share is everything around that body, which is otherwise forty lines of
 * identical boilerplate per page and five chances to drift.
 *
 * The hero matches /our-team's: azure band, pill eyebrow, thin display heading.
 */
export default function PageShell({
  slug,
  name,
  eyebrow,
  title,
  lead,
  heroImage,
  heroImageMobile,
  heroAside,
  heroBelow,
  children,
  ctaHeading,
  related,
  showReviews = true,
  activeLabel = "About",
}: {
  slug: string;
  /** Page name — drives the conversion lane and the nav highlight. */
  name: string;
  eyebrow: string;
  title: ReactNode;
  lead?: ReactNode;
  /**
   * Photographic hero backdrop. Every About page passes the same one
   * (ABOUT_HERO) so the section reads as one set; the scrim inside HeroBanner
   * darkens the left half, which is where the headline sits.
   */
  heroImage?: string;
  /** Portrait crop for phones. HeroBanner falls back to `heroImage`. */
  heroImageMobile?: string;
  /** Optional right-hand column in the hero (a photo, a tile). */
  heroAside?: ReactNode;
  /**
   * Trust signals under the hero CTA — where /our-team and /awards put theirs.
   * A tile this small needs the copy beside it to have any weight; parked in
   * its own column it just floats in the empty half of the band.
   */
  heroBelow?: ReactNode;
  children: ReactNode;
  ctaHeading?: ReactNode;
  related?: RelatedLink[];
  /** Pages that already end in patient quotes suppress the reviews strip. */
  showReviews?: boolean;
  /**
   * Which top-level nav item to highlight. Everything here lives under About
   * except /our-team, which the bar carries as "Doctors".
   */
  activeLabel?: string;
}) {
  const lanes = pageLanes(slug, name);

  return (
    <>
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel={activeLabel} lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. Any
              BreadcrumbList JSON-LD on the page is kept — it drives the trail
              shown in search results, which is independent of the on-page one. */}

          <section className="relative overflow-hidden bg-azure text-white">
            {heroImage && <HeroBanner desktop={heroImage} mobile={heroImageMobile} />}
            <div
              className={`relative mx-auto grid max-w-content gap-12 px-6 pb-[64px] pt-11 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:pb-12 max-[600px]:pt-8 ${
                heroAside ? "grid-cols-[1fr_420px]" : "grid-cols-1"
              }`}
            >
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-white/[.18] bg-white/10 px-[14px] py-[7px] text-[13px] font-semibold uppercase tracking-[.4px] text-[#e9f1f0]">
                  <span className="h-[7px] w-[7px] rounded-full bg-lime" />
                  {eyebrow}
                </div>
                <h1 className="mt-5 max-w-[820px] text-[46px] font-thin leading-[1.1] tracking-[-.2px] max-[600px]:text-[34px]">
                  {title}
                </h1>
                {lead && (
                  <p className="mt-4 max-w-[680px] text-[17px] leading-[1.6] text-[#d3e0e2] max-[600px]:text-[15px]">
                    {lead}
                  </p>
                )}
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location="page_hero"
                  page={lanes.page}
                  className="press mt-7 inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book a Consultation
                </LaneLink>
                {heroBelow && <div className="mt-7">{heroBelow}</div>}
              </div>
              {heroAside}
            </div>
          </section>

          {children}

          <section className="bg-azure">
            <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-12">
              <div>
                <h2 className="text-[30px] font-light leading-[1.2] text-white max-[600px]:text-[24px]">
                  {ctaHeading ?? <>Ready to talk to a <span className="text-lime">pain specialist</span>?</>}
                </h2>
                <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.65] text-[#c9d8dc]">
                  Book a consultation and we&rsquo;ll assess your case in person.
                </p>
              </div>
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="page_footer"
                page={lanes.page}
                className="press inline-flex rounded-[10px] bg-lime px-7 py-[14px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book a Consultation
              </LaneLink>
            </div>
          </section>

          {related?.length ? (
            <section className="border-t border-card-border bg-white">
              <div className="mx-auto max-w-content px-6 py-12">
                <h2 className="text-[24px] font-bold text-azure max-[600px]:text-[20px]">Explore more</h2>
                <div className="mt-7 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {related.map((r) => (
                    <Link
                      key={r.href}
                      href={r.href}
                      className="group flex h-full flex-col rounded-[14px] border border-card-border bg-cream p-5 transition-colors hover:border-teal"
                    >
                      <h3 className="text-[16px] font-bold leading-[1.35] text-azure">{r.label}</h3>
                      {r.note && <p className="mt-2 text-[13.5px] leading-[1.5] text-muted">{r.note}</p>}
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
                        View
                        <ArrowUpRight size={15} />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {showReviews && <Reviews />}
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={lanes} />
      <FloatingCall page={slug} />
    </>
  );
}
