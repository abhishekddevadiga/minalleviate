import Link from "next/link";
import HeroArt from "@/components/ui/HeroArt";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import { Photo } from "@/components/ui/Photo";
import Reviews from "@/components/home/Reviews";
import { mainNav } from "@/data/nav";
import { innerConditionLanes } from "@/data/conversion";
import { conditionPages } from "@/data/conditionPages";
import { innerByParent, type InnerCondition } from "@/data/innerConditions";
import { ArrowUpRight } from "@/components/icons";
import ConditionVideos from "@/components/condition/ConditionVideos";
import { treatmentsForCondition, treatmentHref } from "@/data/conditionLinks";
import { ArticleSections, ArticleFaqs, faqJsonLd, withoutDuplicateFaqSection } from "@/components/ui/MigratedArticle";
import BlogLinks from "@/components/condition/BlogLinks";
import Locations from "@/components/home/Locations";
import { conditionReviews, conditionPatientVideos } from "@/lib/pageReviews";
import RedesignInnerPage from "@/components/redesign/RedesignInnerPage";
import { layoutFor } from "@/data/innerPageLayout";

const slugify = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

const TREATMENT_SLUG: Record<string, string> = {
  "Nerve Blocks": "non-surgical-injections-and-blocks",
  Radiofrequency: "radiofrequency-ablation",
  "Targeted / Image Guided Orthobiologics": "regenerative-medicine-treatment",
  "Non-Surgical Image Guided Orthopaedics": "non-surgical-injections-and-blocks",
};

export default function InnerConditionPage({ data }: { data: InnerCondition }) {
  // Pages the client has signed off for the new layout render that instead —
  // same content, in the running order and section layouts of their mockup.
  // Everything else keeps the article-with-a-rail layout below.
  const richLayout = layoutFor(data.parent, data.slug);
  if (richLayout) return <RedesignInnerPage page={{ kind: "condition", data }} layout={richLayout} />;

  const {
    slug, parent, name, title, metaDesc,
    img, imgWidth, imgHeight, sections, faqs, videos,
  } = data;
  const hub = conditionPages[parent];
  const lanes = innerConditionLanes(slug, name, parent);
  const siblings = innerByParent(parent).filter((c) => c.slug !== slug);

  const hubTreatments = treatmentsForCondition(hub?.approach.treatments ?? []);
  // Reviews come from the master sheet, picked here on the server: this
  // condition's hub first, then the generic praise reviews.
  const reviews = conditionReviews(parent);
  // Not a clip the page's own "Video Spotlight" reel above already plays.
  const ownVideoIds = new Set((videos ?? []).map((v) => v.id));
  const patientVideos = conditionPatientVideos(parent).filter((v) => !ownVideoIds.has(v.id));

  // MedicalWebPage + FAQPage: the sub-condition pages are the long-tail entry
  // point from search, so the FAQ block is worth marking up explicitly.
  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalWebPage",
      name: title,
      description: metaDesc,
      url: `https://alleviatepainclinic.com/${parent}/${slug}/`,
      about: { "@type": "MedicalCondition", name },
      provider: { "@type": "MedicalClinic", name: "Alleviate Pain Clinic" },
    },
  ];
  if (faqs.length) jsonLd.push(faqJsonLd(faqs));

  return (
    <>
      {jsonLd.map((ld, i) => (
        <script
          key={i}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }}
        />
      ))}
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="Conditions" lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. Any
              BreadcrumbList JSON-LD on the page is kept — it drives the trail
              shown in search results, which is independent of the on-page one. */}

          {/* Title + lead. The image column is sized by the artwork rather than
              the artwork squeezed into the column, and drops out when there is
              none — the old fixed 420x300 frame cropped away 44% of these
              334x426 portraits and upscaled what was left by a quarter. */}
          <section
            className={`mx-auto grid max-w-content gap-12 px-6 py-12 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:py-8 ${
              img ? "grid-cols-[1fr_auto]" : "grid-cols-1"
            }`}
          >
            <div className={img ? "" : "max-w-[72ch]"}>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                {hub?.breadcrumb ?? "Conditions"}
              </div>
              <h1 className="mt-3 text-[40px] font-extrabold leading-[1.1] tracking-[-.8px] text-azure max-[600px]:text-[28px]">
                {title}
              </h1>
              {metaDesc && (
                <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-body">{metaDesc}</p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location="inner_condition_hero"
                  page={lanes.page}
                  className="press inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book an Appointment
                </LaneLink>
                <Link
                  href={`/${parent}/`}
                  className="press inline-flex items-center gap-1 rounded-[10px] border border-card-border bg-white px-6 py-[13px] font-sans text-[15px] font-bold text-azure hover:border-teal"
                >
                  All {hub?.shortLabel ?? "condition"} conditions
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            {img && imgWidth && imgHeight && (
              <HeroArt src={img} alt={name} width={imgWidth} height={imgHeight} />
            )}
          </section>

          {/* Body copy with its figures inline, and a rail carrying the two
              things a reader wants next: how this is treated, then what we have
              written about it. Mirrors the source page, which runs the diagrams
              under the headings they illustrate and closes with the treatment
              list rather than hiding either in a gallery. */}
          <section className="border-t border-card-border bg-white">
            <div className="mx-auto grid max-w-content grid-cols-[minmax(0,1fr)_320px] items-start gap-12 px-6 py-14 max-[1024px]:grid-cols-1 max-[1024px]:gap-8 max-[600px]:py-10">
              <div className="flex flex-col gap-10">
                <ArticleSections sections={withoutDuplicateFaqSection(sections, faqs)} />
              </div>

              <aside className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--site-header-h)+1.5rem)]">
                {hubTreatments.length ? (
                  <nav className="rounded-[18px] border border-card-border bg-cream p-6">
                    <h2 className="text-[13px] font-bold uppercase tracking-[1.6px] text-teal">
                      How we treat it
                    </h2>
                    <ul className="mt-4 flex flex-col gap-3">
                      {hubTreatments.map((t) => (
                        <li key={t.slug}>
                          <Link
                            href={treatmentHref(t)}
                            className="group flex items-start justify-between gap-3 text-[15px] font-semibold leading-[1.4] text-azure hover:text-teal"
                          >
                            {t.name}
                            <ArrowUpRight size={15} className="mt-[2px] shrink-0 text-teal" />
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <LaneLink
                      lane="book"
                      href={lanes.bookHref}
                      location="inner_sidebar"
                      page={lanes.page}
                      className="press mt-5 inline-flex w-full justify-center rounded-[10px] bg-lime px-5 py-[12px] font-sans text-[14.5px] font-bold text-ink hover:bg-lime-hover"
                    >
                      Book a Consultation
                    </LaneLink>
                  </nav>
                ) : null}

              </aside>
            </div>
          </section>

          {/* The page's own clips. Per body area at source, so sibling pages
              legitimately share a reel. */}
          {videos?.length ? (
            <ConditionVideos
              label={name}
              videos={videos}
              eyebrow="Video Spotlight"
              title={
                <>
                  <span className="text-teal">Watch</span>{" "}
                  <span className="text-azure">{name.toLowerCase()} explained</span>
                </>
              }
              ariaLabel={`${name} videos`}
              tone="white"
            />
          ) : null}

          {/* CTA */}
          <section className="bg-azure">
            <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-12">
              <div>
                <h2 className="text-[30px] font-light leading-[1.2] text-white max-[600px]:text-[24px]">
                  Living with <span className="text-lime">{name.toLowerCase()}</span>?
                </h2>
                <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.65] text-[#c9d8dc]">
                  Speak to a pain specialist about non-surgical options for your case.
                </p>
              </div>
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="inner_condition_footer"
                page={lanes.page}
                className="press inline-flex rounded-[10px] bg-lime px-7 py-[14px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book an Appointment
              </LaneLink>
            </div>
          </section>

          {/* Sibling conditions — interlinking within the hub */}
          {siblings.length ? (
            <section className="border-t border-card-border bg-white">
              <div className="mx-auto max-w-content px-6 py-12">
                <h2 className="text-[24px] font-bold text-azure max-[600px]:text-[20px]">
                  Other {hub?.shortLabel?.toLowerCase() ?? ""} conditions we treat
                </h2>
                <div className="mt-7 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {siblings.map((c) => (
                    <Link
                      key={c.slug}
                      href={`/${c.parent}/${c.slug}/`}
                      className="group flex h-full flex-col rounded-[14px] border border-card-border bg-cream p-5 transition-colors hover:border-teal"
                    >
                      <h3 className="text-[16px] font-bold leading-[1.35] text-azure">{c.name}</h3>
                      <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
                        Read more
                        <ArrowUpRight size={15} />
                      </span>
                    </Link>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {/* Patient reviews from the master sheet, picked on the server. */}
          <Reviews
            items={reviews}
            heading={`Real ${name} Relief. Real Stories.`}
            intro={`Reviews from patients treated at Alleviate, in their own words.`}
          />

          {/* Patient clips straight under the written reviews, so the proof
              sits in one place. The hub's own, from data/conditionPages.ts. */}
          {patientVideos.length ? (
            <ConditionVideos
              label={name}
              videos={patientVideos}
              ariaLabel={`${name} patient video testimonials`}
              tone="white"
            />
          ) : null}

          {/* The foot of the page, in the client's order: the clinics, the blog
              posts, then the FAQ. */}
          <Locations />
          <BlogLinks hubSlug={parent} name={name} />
          <ArticleFaqs faqs={faqs} />

        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={lanes} />
    </>
  );
}
