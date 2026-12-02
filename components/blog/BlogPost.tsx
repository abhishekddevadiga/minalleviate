import Link from "next/link";
import { Figures as ArticleFigures } from "@/components/ui/MigratedArticle";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import Reviews from "@/components/home/Reviews";
import { PhoneIcon } from "@/components/icons";
import { googleUrlFor } from "@/data/locations";
import { site } from "@/data/site";
import { mainNav } from "@/data/nav";
import { blogLanes, callHref, branchRating } from "@/data/conversion";
import GoogleRating from "@/components/ui/GoogleRating";
import { blogCategories, postBySlug, recentPosts, type BlogPost } from "@/data/blog";
import { doctorByName } from "@/data/doctors";
import BlogToc from "@/components/blog/BlogToc";

function initials(name: string) {
  return name.replace(/^Dr\.?\s*/i, "").split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
}

/**
 * Byline avatar. Uses the doctor's own photo when the author matches the
 * roster; otherwise falls back to their initials on the teal disc.
 */
function AuthorAvatar({ name, img, size, text }: { name: string; img?: string; size: number; text: number }) {
  const common = `shrink-0 overflow-hidden rounded-full`;
  return img ? (
    <img
      src={img}
      alt={name}
      className={`${common} object-cover object-top bg-mint-2`}
      style={{ width: size, height: size }}
    />
  ) : (
    <span
      className={`${common} flex items-center justify-center bg-teal font-bold text-white`}
      style={{ width: size, height: size, fontSize: text }}
    >
      {initials(name)}
    </span>
  );
}

/**
 * End-of-article author card. Becomes a link to the doctor's profile page when
 * the byline matches the roster.
 */
function AuthorCard({ name, quals, img, href }: { name: string; quals: string; img?: string; href?: string }) {
  const inner = (
    <>
      <AuthorAvatar name={name} img={img} size={56} text={18} />
      <div>
        <h5 className="text-[15px] font-bold text-azure underline-offset-2 group-hover:text-teal group-hover:underline">{name}</h5>
        <p className="mt-1 text-[13.5px] leading-[1.5] text-muted">{quals}</p>
        {href && <span className="mt-2 inline-block text-[13px] font-semibold text-teal">View full profile &rarr;</span>}
      </div>
    </>
  );
  const box = "mt-10 flex items-start gap-4 rounded-[14px] bg-mint p-6";
  return href ? (
    <Link href={href} className={`group ${box} transition-shadow hover:shadow-card-sm`}>{inner}</Link>
  ) : (
    <div className={box}>{inner}</div>
  );
}

function YouTube({ id, title }: { id: string; title: string }) {
  return (
    <div className="my-6 aspect-video overflow-hidden rounded-[14px]">
      <iframe
        className="h-full w-full"
        src={`https://www.youtube-nocookie.com/embed/${id}`}
        title={title}
        loading="lazy"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}

function InlineCTA({ heading, sub }: { heading: string; sub: string }) {
  return (
    <div className="my-9 flex flex-wrap items-center justify-between gap-4 rounded-[14px] bg-azure px-7 py-6">
      <div>
        <h4 className="text-[18px] font-bold text-white">{heading}</h4>
        <p className="mt-1 text-[14px] text-mint">{sub}</p>
      </div>
      <LaneLink
        lane="book"
        href={blogLanes.bookHref}
        location="blog_inline_cta"
        page={blogLanes.page}
        className="press whitespace-nowrap rounded-[10px] bg-lime px-6 py-[12px] text-[14px] font-bold text-ink hover:bg-lime-hover"
      >
        Book a consultation
      </LaneLink>
    </div>
  );
}

export default function BlogPost({ post }: { post: BlogPost }) {
  // Eight, not four: the list scrolls in a fixed-height box now, so a
  // longer roll gives the reader something to scroll through.
  const recent = recentPosts(post.slug, 8);
  const related = post.related.map(postBySlug).filter((p): p is BlogPost => Boolean(p)).slice(0, 4);
  // Byline links through to the author's profile page when they are on the
  // doctor roster. Non-doctor bylines ("Alleviate Pain Clinic") stay plain text.
  const authorDoctor = doctorByName(post.author.name);
  const authorHref = authorDoctor ? `/${authorDoctor.slug}/` : undefined;

  return (
    <>
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="About" lanes={blogLanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. Any
              BreadcrumbList JSON-LD on the page is kept — it drives the trail
              shown in search results, which is independent of the on-page one. */}

          {/* Hero */}
          <header className="mx-auto max-w-wide px-6 pt-5">
            <Link
              href={`/blog/category/${post.categorySlug}/`}
              className="inline-block rounded-full bg-mint px-3 py-[6px] text-[12px] font-bold uppercase tracking-wide text-teal"
            >
              {post.category}
            </Link>
            <h1 className="mt-4 max-w-[860px] text-[38px] font-extrabold leading-[1.18] text-azure max-[600px]:text-[27px]">
              {post.title}
            </h1>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-[13.5px] text-muted">
              {authorHref ? (
                <Link href={authorHref} className="group flex items-center gap-3">
                  <AuthorAvatar name={post.author.name} img={authorDoctor?.img} size={38} text={14} />
                  <span className="font-semibold text-azure underline-offset-2 group-hover:text-teal group-hover:underline">
                    {post.author.name}
                  </span>
                </Link>
              ) : (
                <>
                  <AuthorAvatar name={post.author.name} size={38} text={14} />
                  <span className="font-semibold text-azure">{post.author.name}</span>
                </>
              )}
              <span className="h-1 w-1 rounded-full bg-muted" />
              <span>{post.date}</span>
              <span className="h-1 w-1 rounded-full bg-muted" />
              <span>{post.readMins} min read</span>
            </div>
            <div className="mt-6 overflow-hidden rounded-[16px]">
              <img src={post.heroImg} alt={post.title} className="max-h-[440px] w-full object-cover" />
            </div>
            {/* Standalone video after the title (brief §2) */}
            {post.topVideo && <YouTube id={post.topVideo} title={post.title} />}
          </header>

          {/* 3-col: sticky TOC · article · sidebar */}
          <div className="mx-auto grid max-w-wide grid-cols-[220px_minmax(0,1fr)_320px] gap-10 px-6 py-12 max-[1024px]:grid-cols-1 max-[1024px]:gap-8">
            {/* LEFT rail: TOC with the reviews widget stacked beneath it. Both
                live in one wrapper because the grid has exactly three columns —
                as separate children the widget took the article's column and
                pushed the article into the sidebar (desktop only, since the
                widget is hidden below lg). */}
            <div className="thin-scroll flex flex-col gap-5 max-[1024px]:mb-2 lg:overflow-y-auto lg:sticky lg:top-[calc(var(--site-header-h)+1rem)] lg:h-[calc(100vh-var(--site-header-h)-2rem)] lg:pr-1">
              {/* Collapsible TOC (brief §2), with the section under the reader
                  highlighted — client-side, so it lives in its own component. */}
              <BlogToc
                items={[
                  ...post.sections.map((sec) => ({ id: sec.id, label: sec.heading })),
                  ...(post.faqs.length > 0 ? [{ id: "faqs", label: "FAQs" }] : []),
                ]}
              />

              {/* Aggregate Google rating — site-wide here, because a blog post
                  is not tied to a branch. The same component renders the
                  per-branch score on the location and clinic pages, so the two
                  presentations cannot drift apart. */}
              <GoogleRating
                rating={branchRating({ name: "" })}
                href={googleUrlFor("Sadashivanagar")}
                className="hidden lg:block"
              />
            </div>

            {/* CENTER: article */}
            <article className="min-w-0">
              {/* Same treatment as a section body: migrated intros carry markup
                  (links, lists), which a plain {…} would print as raw tags — and
                  a <p> can't legally wrap the block elements some of them use. */}
              {post.intro && (
                <div
                  className="blog-body mb-4 text-[16.5px] leading-[1.7] text-body"
                  dangerouslySetInnerHTML={{ __html: post.intro }}
                />
              )}
              {post.introFigures?.length ? <ArticleFigures figures={post.introFigures} /> : null}
              {post.introVideo && <YouTube id={post.introVideo} title={post.title} />}

              {post.sections.map((s) => (
                <section key={s.id} id={s.id} className="scroll-mt-[calc(var(--site-header-h)+1rem)]">
                  <h2 className="mb-3 mt-9 text-[24px] font-bold text-azure max-[600px]:text-[21px]">{s.heading}</h2>
                  <div
                    className="blog-body text-[16px] leading-[1.7] text-body"
                    dangerouslySetInnerHTML={{ __html: s.html }}
                  />
                  {/* The article's own pictures, under the heading they were
                      published under. Rendered through the shared figure block
                      so they keep their own size — the previous markup stretched
                      every one to the column width under object-cover, which
                      crops a diagram to a letterbox. */}
                  {s.figures?.length ? <ArticleFigures figures={s.figures} /> : null}
                  {s.youtube && <YouTube id={s.youtube} title={s.heading} />}
                  {s.cta && <InlineCTA heading={s.cta.heading} sub={s.cta.sub} />}
                </section>
              ))}

              {/* FAQs — collapsed by default (brief §2). Rendered only when the
                  post actually has some: most migrated posts do not, and an
                  unconditional block printed the heading and its rule with
                  nothing underneath on every one of them. */}
              {post.faqs.length > 0 && (
                <>
                  <h2 id="faqs" className="mb-2 mt-12 scroll-mt-[calc(var(--site-header-h)+1rem)] text-[24px] font-bold text-azure">Frequently asked questions</h2>
                  <div className="border-t border-card-border">
                    {post.faqs.map((f) => (
                      <details key={f.q} className="group border-b border-card-border py-4">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[15.5px] font-semibold text-azure [&::-webkit-details-marker]:hidden">
                          {f.q}
                          <span className="text-teal transition-transform group-open:rotate-45">+</span>
                        </summary>
                        {f.a && <p className="mt-3 text-[15px] leading-[1.6] text-muted">{f.a}</p>}
                        {f.bullets && f.bullets.length > 0 && (
                          <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px] leading-[1.6] text-muted">
                            {f.bullets.map((b) => <li key={b}>{b}</li>)}
                          </ul>
                        )}
                      </details>
                    ))}
                  </div>
                </>
              )}

              {/* The article's own clips. The old theme runs these below the
                  post rather than inside it, and they are curated per article —
                  54 of the blog's 76 ids appear on exactly one post. */}
              {post.videos?.length ? (
                <div className="mt-10">
                  <h2 className="mb-4 text-[24px] font-bold text-azure max-[600px]:text-[21px]">
                    Watch
                  </h2>
                  <div className="flex flex-col gap-6">
                    {post.videos.map((v) => <YouTube key={v.id} id={v.id} title={v.title} />)}
                  </div>
                </div>
              ) : null}

              {/* Author card */}
              <AuthorCard
                name={post.author.name}
                quals={post.author.quals}
                img={authorDoctor?.img}
                href={authorHref}
              />

              {/* Related blogs — 3–4 tiles (brief §2) */}
              {related.length > 0 && (
                <div className="mt-12">
                  <h3 className="mb-5 text-[20px] font-bold text-azure">Related articles</h3>
                  <div className="grid grid-cols-3 gap-5 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                    {related.map((r) => (
                      <Link
                        key={r.slug}
                        href={`/blog/${r.slug}/`}
                        className="group overflow-hidden rounded-[14px] border border-card-border bg-white transition-shadow hover:shadow-card"
                      >
                        <div className="aspect-video overflow-hidden bg-mint-2">
                          <img src={r.heroImg} alt={r.title} className="h-full w-full object-cover" />
                        </div>
                        <div className="p-4">
                          <span className="text-[11.5px] font-bold uppercase tracking-wide text-teal">{r.category}</span>
                          <h4 className="mt-1 text-[15px] font-semibold leading-[1.4] text-azure group-hover:text-teal">{r.title}</h4>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </article>

            {/* RIGHT: sticky book card + recent + categories */}
            {/* The rail is capped at the viewport so it pins under the header
                instead of sliding beneath it, and scrolls internally when the
                cards below need more room than a short screen leaves them. */}
            <aside className="thin-scroll flex flex-col gap-6 max-[1024px]:order-3 lg:overflow-y-auto lg:sticky lg:top-[calc(var(--site-header-h)+1rem)] lg:h-[calc(100vh-var(--site-header-h)-2rem)] lg:pr-1">
              <div className="shrink-0 rounded-[16px] bg-azure p-6 text-center">
                <h4 className="text-[17px] font-bold text-white">Live Pain Free</h4>
                <p className="mt-2 text-[13.5px] text-mint">Speak to a specialist about your pain today.</p>
                {/* Phone-first CTA — a real number converts better than a generic button. */}
                <div className="mt-4 text-[12px] font-semibold uppercase tracking-wide text-mint">Call us at</div>
                <LaneLink
                  lane="call"
                  href={callHref}
                  location="blog_sidebar"
                  page={blogLanes.page}
                  className="press mt-1 flex items-center justify-center gap-2 text-[20px] font-extrabold text-lime hover:text-lime-hover"
                  aria-label={`Call ${site.phone}`}
                >
                  <PhoneIcon size={18} />
                  {site.phone}
                </LaneLink>
                <LaneLink
                  lane="book"
                  href={blogLanes.bookHref}
                  location="blog_sidebar"
                  page={blogLanes.page}
                  className="press mt-4 block rounded-[10px] bg-lime py-3 text-[14px] font-bold text-ink hover:bg-lime-hover"
                >
                  Book an Appointment
                </LaneLink>
              </div>

              <div className="rounded-[16px] border border-card-border bg-white p-6 lg:flex lg:min-h-[300px] lg:flex-1 lg:flex-col lg:overflow-clip">
                <div className="mb-4 shrink-0 text-[12px] font-bold uppercase tracking-wide text-teal">Recent blogs</div>
                {/* Bounded and self-scrolling, so the card keeps a fixed height
                    instead of pushing the categories block below the fold. */}
                <div className="rail-scroll -mr-2 flex max-h-[320px] flex-col pr-2 lg:max-h-none lg:min-h-0 lg:flex-1">
                  {recent.map((r) => (
                    <Link key={r.slug} href={`/blog/${r.slug}/`} className="flex gap-3 border-b border-card-border py-3 last:border-0 last:pb-0">
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-[10px] bg-mint-2">
                        <img src={r.heroImg} alt="" className="h-full w-full object-cover" />
                      </div>
                      <div>
                        <h6 className="text-[13.5px] font-semibold leading-[1.4] text-azure">{r.title}</h6>
                        <span className="text-[11.5px] text-muted">{r.date}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>

              <div className="shrink-0 rounded-[16px] border border-card-border bg-white p-6">
                <div className="mb-4 text-[12px] font-bold uppercase tracking-wide text-teal">Browse by topic</div>
                <div className="flex flex-wrap gap-2">
                  {blogCategories.map((c) => (
                    <Link key={c.slug} href={`/blog/category/${c.slug}/`} className="rounded-full bg-mint px-3 py-[6px] text-[12px] font-semibold text-teal hover:bg-mint-2">
                      {c.label}
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>

          <Reviews />
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={blogLanes} />
    </>
  );
}
