import type { ReactNode } from "react";
import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import { Photo } from "@/components/ui/Photo";
import Reviews from "@/components/home/Reviews";
import { mainNav } from "@/data/nav";
import { site } from "@/data/site";
import { pageLanes } from "@/data/conversion";
import { ArticleSections, ArticleFaqs, faqJsonLd, withoutDuplicateFaqSection, type ArticleSection, type ArticleFaq } from "@/components/ui/MigratedArticle";
import { ArrowUpRight, PhoneIcon } from "@/components/icons";


/**
 * The shared shell for pages carried over from WordPress that are simply a
 * title, some copy and maybe an FAQ — core marketing, symptom, education and
 * staff-profile pages. Anything with its own structure (conditions, treatments,
 * clinics) has a purpose-built component instead.
 */
export default function MigratedPage({
  slug,
  name,
  title,
  lead,
  img,
  imgPortrait = false,
  eyebrow,
  sections,
  faqs = [],
  ctaHeading,
  related,
}: {
  slug: string;
  name: string;
  /** Source heading. Rendered as a strapline when it differs from `name`. */
  title?: string;
  lead?: string;
  img?: string;
  /** Staff photos are portraits; page imagery is landscape. */
  imgPortrait?: boolean;
  eyebrow: string;
  sections: ArticleSection[];
  faqs?: ArticleFaq[];
  ctaHeading?: ReactNode;
  related?: { href: string; label: string; note?: string }[];
}) {
  const lanes = pageLanes(slug, name);
  // The eyebrow is the page's own section label ("Education", "Our Team");
  // the header highlights top-level nav items, which is a shorter list.
  const navLabel = eyebrow === "Our Team" ? "Doctors" : eyebrow === "Conditions" ? "Conditions" : "About";

  const jsonLd: Record<string, unknown>[] = [{
    "@context": "https://schema.org",
    "@type": "WebPage",
    name,
    description: lead,
    url: `https://alleviatepainclinic.com/${slug}/`,
    publisher: { "@type": "MedicalClinic", name: "Alleviate Pain Clinic" },
  }];
  if (faqs.length) jsonLd.push(faqJsonLd(faqs));

  return (
    <>
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel={navLabel} lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. Any
              BreadcrumbList JSON-LD on the page is kept — it drives the trail
              shown in search results, which is independent of the on-page one. */}

          <section
            className={`mx-auto grid max-w-content gap-12 px-6 py-12 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:py-8 ${
              img ? (imgPortrait ? "grid-cols-[1fr_340px]" : "grid-cols-[1fr_420px]") : "grid-cols-1"
            }`}
          >
            <div>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">{eyebrow}</div>
              <h1 className="mt-3 max-w-[22ch] text-[40px] font-extrabold leading-[1.1] tracking-[-.8px] text-azure max-[600px]:text-[28px]">
                {name}
              </h1>
              {title && title.toLowerCase() !== name.toLowerCase() && (
                <p className="mt-2 max-w-[52ch] text-[17px] font-semibold text-teal">{title}</p>
              )}
              {lead && <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-body">{lead}</p>}
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="page_hero"
                page={lanes.page}
                className="press mt-7 inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book a Consultation
              </LaneLink>
            </div>
            {img && (
              <Photo
                src={img}
                alt={name}
                label={name}
                className={`w-full rounded-[18px] ${imgPortrait ? "h-[400px]" : "h-[300px]"} max-[900px]:h-[240px]`}
                imgClassName={imgPortrait ? "object-top" : ""}
                sizes={imgPortrait ? "(max-width: 900px) 100vw, 340px" : "(max-width: 900px) 100vw, 420px"}
                priority
              />
            )}
          </section>

          {sections.length ? (
            <section className="border-t border-card-border bg-white">
              {/* Two columns rather than one centred 820px measure.
                  The hero above runs to max-w-content, so a lone 820px column
                  stepped the page in by 380px at the first paragraph and left a
                  band of dead white down both sides — the emptiness you see on
                  the thinner pages. The article keeps its readable measure and
                  the rail takes the booking card and the related links, which
                  were previously stranded at the very bottom of the page.
                  Same 3-column idea as components/blog/BlogPost.tsx, minus the
                  TOC: these pages are too short to need one. */}
              <div className="mx-auto grid max-w-content grid-cols-[minmax(0,1fr)_320px] items-start gap-12 px-6 py-14 max-[1024px]:grid-cols-1 max-[1024px]:gap-8 max-[600px]:py-10">
                <div className="flex flex-col gap-10">
                  <ArticleSections sections={withoutDuplicateFaqSection(sections, faqs)} />
                </div>

                <aside className="flex flex-col gap-4 lg:sticky lg:top-[calc(var(--site-header-h)+1.5rem)]">
                  <div className="rounded-[18px] border border-card-border bg-cream p-7">
                    <h2 className="text-[19px] font-bold leading-[1.3] text-azure">
                      Not sure where to start?
                    </h2>
                    <p className="mt-3 text-[14.5px] leading-[1.6] text-body">
                      Tell us where it hurts and we&rsquo;ll match you with the right
                      specialist at your nearest clinic.
                    </p>
                    <LaneLink
                      lane="book"
                      href={lanes.bookHref}
                      location="page_sidebar"
                      page={lanes.page}
                      className="press mt-5 inline-flex w-full justify-center rounded-[10px] bg-lime px-5 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                    >
                      Book a Consultation
                    </LaneLink>
                    <a
                      href={site.phoneHref}
                      className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-[10px] border border-card-border bg-white px-5 py-[12px] text-[14.5px] font-bold text-azure hover:border-teal hover:text-teal"
                    >
                      <PhoneIcon size={15} />
                      {site.phone}
                    </a>
                  </div>

                  {related?.length ? (
                    <nav className="rounded-[18px] border border-card-border bg-white p-7">
                      <h2 className="text-[15px] font-bold uppercase tracking-[1.4px] text-teal">
                        Explore more
                      </h2>
                      <ul className="mt-4 flex flex-col gap-3">
                        {related.map((r) => (
                          <li key={r.href}>
                            <Link
                              href={r.href}
                              className="group flex items-start justify-between gap-3 text-[15px] font-semibold leading-[1.4] text-azure hover:text-teal"
                            >
                              {r.label}
                              <ArrowUpRight size={15} className="mt-[2px] shrink-0 text-teal" />
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </nav>
                  ) : null}
                </aside>
              </div>
            </section>
          ) : null}

          <ArticleFaqs faqs={faqs} />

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


          <Reviews />
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={lanes} />
    </>
  );
}
