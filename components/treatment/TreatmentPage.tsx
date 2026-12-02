import Link from "next/link";
import HeroArt from "@/components/ui/HeroArt";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import { Photo } from "@/components/ui/Photo";
import Reviews from "@/components/home/Reviews";
import Stars, { STAR_GOLD } from "@/components/ui/Stars";
import ConditionVideos from "@/components/condition/ConditionVideos";
import { mainNav } from "@/data/nav";
import { treatmentLanes } from "@/data/conversion";
import {
  treatmentsByParent, treatmentBySlug, treatmentIndex, type TreatmentPage as Data,
} from "@/data/treatments";
import { conditionsForTreatment, blogsForTreatment } from "@/data/treatmentLinks";
import { ArticleSections, ArticleFaqs, faqJsonLd, withoutDuplicateFaqSection } from "@/components/ui/MigratedArticle";
import RedesignInnerPage from "@/components/redesign/RedesignInnerPage";
import { layoutFor } from "@/data/innerPageLayout";
import { ArrowUpRight } from "@/components/icons";

/** Card used for child procedures, sibling procedures and related therapies. */
function TreatmentCard({ t }: { t: Data }) {
  const href = t.parent ? `/${t.parent}/${t.slug}/` : `/${t.slug}/`;
  const art = t.cardImg ?? t.img;
  return (
    <Link
      href={href}
      className="group flex h-full flex-col overflow-hidden rounded-[14px] border border-card-border bg-cream transition-colors hover:border-teal"
    >
      {/* The thumbnail the old site's own hub grid drew this procedure with.
          Fixed box here on purpose: these are all the same 340x457 artwork, so
          a uniform card is the source's own layout rather than a crop that
          costs anything — the diagrams that must not be cropped are the ones in
          the body, which render at their own size. */}
      {art && (
        <Photo
          src={art}
          alt={t.name}
          label={t.name}
          className="h-[132px] w-full shrink-0"
          imgClassName="object-top"
          sizes="(max-width: 600px) 100vw, (max-width: 900px) 50vw, 300px"
        />
      )}
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-[16px] font-bold leading-[1.35] text-azure">{t.name}</h3>
        {t.blurb && <p className="mt-2 text-[13.5px] leading-[1.5] text-muted">{t.blurb}</p>}
        <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
          Read more
          <ArrowUpRight size={15} />
        </span>
      </div>
    </Link>
  );
}

export default function TreatmentPage({ data }: { data: Data }) {
  // Procedure pages the client has signed off for the new layout render that
  // instead — same content, in the running order and section layouts of their
  // mockup. Hubs, standalone therapies and every other procedure keep the
  // article-with-a-rail layout below.
  const richLayout = data.parent ? layoutFor(data.parent, data.slug) : undefined;
  if (richLayout) return <RedesignInnerPage page={{ kind: "treatment", data }} layout={richLayout} />;

  const {
    slug, kind, parent, name, title, metaDesc, blurb,
    img, imgWidth, imgHeight, sections, faqs, videos, reviews,
  } = data;
  const lanes = treatmentLanes(slug, name);
  const hub = parent ? treatmentBySlug(parent) : undefined;
  const children = kind === "hub" ? treatmentsByParent(slug) : [];
  // Procedures show their siblings; hubs and standalone therapies show the
  // other top-level treatments instead.
  const related = kind === "inner"
    ? treatmentsByParent(parent!).filter((t) => t.slug !== slug)
    : treatmentIndex.filter((t) => t.slug !== slug).slice(0, 8);

  const conditions = conditionsForTreatment(data);
  const posts = blogsForTreatment(data);
  const hasRail = conditions.length > 0 || posts.length > 0;

  const jsonLd: Record<string, unknown>[] = [
    {
      "@context": "https://schema.org",
      "@type": "MedicalProcedure",
      name,
      description: metaDesc || blurb,
      url: `https://alleviatepainclinic.com${parent ? `/${parent}` : ""}/${slug}/`,
      provider: { "@type": "MedicalClinic", name: "Alleviate Pain Clinic" },
    },
  ];
  if (faqs.length) jsonLd.push(faqJsonLd(faqs));

  return (
    <>
      {jsonLd.map((ld, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      ))}
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="Treatments" lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. Any
              BreadcrumbList JSON-LD on the page is kept — it drives the trail
              shown in search results, which is independent of the on-page one. */}

          {/* The image column is sized by the artwork rather than the other way
              round, and disappears entirely when there is none — the old fixed
              420px column left a third of the hero empty on 34 pages. */}
          <section
            className={`mx-auto grid max-w-content gap-12 px-6 py-12 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:py-8 ${
              img ? "grid-cols-[1fr_auto]" : "grid-cols-1"
            }`}
          >
            <div className={img ? "" : "max-w-[72ch]"}>
              <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                {hub ? hub.name : "Treatment"}
              </div>
              <h1 className="mt-3 text-[40px] font-extrabold leading-[1.1] tracking-[-.8px] text-azure max-[600px]:text-[28px]">
                {name}
              </h1>
              {/* The source <h1> is usually a slogan ("Pulsing Away Pain,
                  Powering Lives"). It reads as a strapline under the real name
                  rather than as the page title. */}
              {title && title.toLowerCase() !== name.toLowerCase() && (
                <p className="mt-2 text-[17px] font-semibold text-teal">{title}</p>
              )}
              {(metaDesc || blurb) && (
                <p className="mt-4 max-w-[62ch] text-[17px] leading-[1.7] text-body">{metaDesc || blurb}</p>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <LaneLink
                  lane="book"
                  href={lanes.bookHref}
                  location="treatment_hero"
                  page={lanes.page}
                  className="press inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book a Consultation
                </LaneLink>
                <Link
                  href="/treatment/"
                  className="press inline-flex items-center gap-1 rounded-[10px] border border-card-border bg-white px-6 py-[13px] font-sans text-[15px] font-bold text-azure hover:border-teal"
                >
                  All treatments
                  <ArrowUpRight size={15} />
                </Link>
              </div>
            </div>
            {img && imgWidth && imgHeight && (
              <HeroArt src={img} alt={name} width={imgWidth} height={imgHeight} />
            )}
          </section>

          {/* Body copy with its figures inline, and a rail carrying what a
              reader wants next: what this treats, then what we have written
              about it. The rail is dropped when there is nothing to put in it,
              so the copy takes the full width rather than leaving a gap. */}
          {sections.length ? (
            <section className="border-t border-card-border bg-white">
              <div
                className={`mx-auto grid max-w-content items-start gap-12 px-6 py-14 max-[1024px]:grid-cols-1 max-[1024px]:gap-8 max-[600px]:py-10 ${
                  hasRail ? "grid-cols-[minmax(0,1fr)_320px]" : "grid-cols-1"
                }`}
              >
                <div className={`flex flex-col gap-10 ${hasRail ? "" : "mx-auto max-w-[820px]"}`}>
                  <ArticleSections sections={withoutDuplicateFaqSection(sections, faqs)} />
                </div>

                {hasRail && (
                  <aside className="flex flex-col gap-5 lg:sticky lg:top-[calc(var(--site-header-h)+1.5rem)]">
                    {conditions.length ? (
                      <nav className="rounded-[18px] border border-card-border bg-cream p-6">
                        <h2 className="text-[13px] font-bold uppercase tracking-[1.6px] text-teal">
                          What this treats
                        </h2>
                        <ul className="mt-4 flex flex-col gap-3">
                          {conditions.map((c) => (
                            <li key={c.href}>
                              <Link
                                href={c.href}
                                className="group flex items-start justify-between gap-3 text-[15px] font-semibold leading-[1.4] text-azure hover:text-teal"
                              >
                                {c.name}
                                <ArrowUpRight size={15} className="mt-[2px] shrink-0 text-teal" />
                              </Link>
                            </li>
                          ))}
                        </ul>
                        <LaneLink
                          lane="book"
                          href={lanes.bookHref}
                          location="treatment_sidebar"
                          page={lanes.page}
                          className="press mt-5 inline-flex w-full justify-center rounded-[10px] bg-lime px-5 py-[12px] font-sans text-[14.5px] font-bold text-ink hover:bg-lime-hover"
                        >
                          Book a Consultation
                        </LaneLink>
                      </nav>
                    ) : null}

                    {posts.length ? (
                      <nav className="rounded-[18px] border border-card-border bg-white p-6">
                        <h2 className="text-[13px] font-bold uppercase tracking-[1.6px] text-teal">
                          Related reading
                        </h2>
                        <ul className="mt-4 flex flex-col gap-4">
                          {posts.map((b) => (
                            <li key={b.slug}>
                              <Link href={`/blog/${b.slug}/`} className="group flex gap-3">
                                <Photo
                                  src={b.heroImg}
                                  alt={b.title}
                                  label={b.category}
                                  className="h-[52px] w-[64px] shrink-0 rounded-[10px]"
                                  sizes="64px"
                                />
                                <span className="text-[14px] font-semibold leading-[1.4] text-azure group-hover:text-teal">
                                  {b.title}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </nav>
                    ) : null}
                  </aside>
                )}
              </div>
            </section>
          ) : null}

          {/* A hub's real job is to route people to the procedure beneath it. */}
          {children.length ? (
            <section className="border-t border-card-border bg-white">
              <div className="mx-auto max-w-content px-6 py-12">
                <h2 className="text-[28px] font-extrabold tracking-[-.4px] text-azure max-[600px]:text-[22px]">
                  Procedures we offer
                </h2>
                <div className="mt-7 grid grid-cols-3 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {children.map((t) => <TreatmentCard key={t.slug} t={t} />)}
                </div>
              </div>
            </section>
          ) : null}

          <ArticleFaqs faqs={faqs} />

          {/* The page's own clips, from the source's settings JSON. Per body
              area rather than per procedure, so sibling pages share a reel. */}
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

          <section className="bg-azure">
            <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-12">
              <div>
                <h2 className="text-[30px] font-light leading-[1.2] text-white max-[600px]:text-[24px]">
                  Is <span className="text-lime">{name.toLowerCase()}</span> right for you?
                </h2>
                <p className="mt-3 max-w-[56ch] text-[16px] leading-[1.65] text-[#c9d8dc]">
                  Our specialists will assess your case and talk you through the options.
                </p>
              </div>
              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="treatment_footer"
                page={lanes.page}
                className="press inline-flex rounded-[10px] bg-lime px-7 py-[14px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book a Consultation
              </LaneLink>
            </div>
          </section>

          {related.length ? (
            <section className="border-t border-card-border bg-white">
              <div className="mx-auto max-w-content px-6 py-12">
                <h2 className="text-[24px] font-bold text-azure max-[600px]:text-[20px]">
                  {kind === "inner" && hub ? `Other ${hub.name.toLowerCase()}` : "Other treatments we offer"}
                </h2>
                <div className="mt-7 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {related.map((t) => <TreatmentCard key={`${t.parent ?? ""}/${t.slug}`} t={t} />)}
                </div>
              </div>
            </section>
          ) : null}

          {/* This procedure's own patients, as the source page shows them,
              in our template. Falls back to the shared strip on the twelve
              pages whose source carries no slider. */}
          {reviews?.length ? (
            <section className="border-t border-card-border bg-cream">
              <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
                <div className="mx-auto max-w-[680px] text-center">
                  <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
                    Patient Stories
                  </div>
                  <h2 className="mt-3 text-[34px] font-light leading-[1.2] text-azure max-[600px]:text-[26px]">
                    Treated with {name.toLowerCase()} at Alleviate
                  </h2>
                </div>
                <div className="mt-11 grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                  {reviews.slice(0, 3).map((r) => (
                    <figure key={r.quote.slice(0, 40)} className="flex flex-col rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm">
                      <Stars size={16} color={STAR_GOLD} />
                      <blockquote className="mt-4 flex-1 text-[15px] leading-[1.65] text-body">{r.quote}</blockquote>
                      <figcaption className="mt-5 text-[15px] font-bold text-azure">{r.name}</figcaption>
                    </figure>
                  ))}
                </div>
              </div>
            </section>
          ) : (
            <Reviews />
          )}
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={lanes} />
    </>
  );
}
