import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import Reviews from "@/components/home/Reviews";
import { mainNav } from "@/data/nav";
import { blogLanes } from "@/data/conversion";
import { blogCategories, type BlogPost } from "@/data/blog";

/** Shared listing shell for the blog index and category pages. */
export default function BlogIndex({
  title,
  intro,
  posts,
  activeCategory,
}: {
  title: string;
  intro: string;
  posts: BlogPost[];
  activeCategory?: string;
}) {
  return (
    <>
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="About" lanes={blogLanes} topVariant="home" />

        <main className="bg-cream">
          <section className="border-b border-card-border bg-white">
            <div className="mx-auto max-w-content px-6 py-12 max-[600px]:py-9">
              <h1 className="text-[38px] font-extrabold leading-[1.15] text-azure max-[600px]:text-[28px]">{title}</h1>
              <p className="mt-3 max-w-[640px] text-[16.5px] leading-[1.6] text-body">{intro}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                <Link
                  href="/blog/"
                  className={`rounded-full px-4 py-[7px] text-[13.5px] font-semibold ${
                    activeCategory ? "bg-mint text-teal hover:bg-mint-2" : "bg-azure text-white"
                  }`}
                >
                  All
                </Link>
                {blogCategories.map((c) => (
                  <Link
                    key={c.slug}
                    href={`/blog/category/${c.slug}/`}
                    className={`rounded-full px-4 py-[7px] text-[13.5px] font-semibold ${
                      activeCategory === c.slug ? "bg-azure text-white" : "bg-mint text-teal hover:bg-mint-2"
                    }`}
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            </div>
          </section>

          <section className="mx-auto max-w-content px-6 py-12">
            {posts.length === 0 ? (
              <p className="text-[16px] text-muted">No articles here yet - check back soon.</p>
            ) : (
              <div className="grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                {posts.map((p) => (
                  <Link
                    key={p.slug}
                    href={`/blog/${p.slug}/`}
                    className="group flex flex-col overflow-hidden rounded-[16px] border border-card-border bg-white transition-shadow hover:shadow-card"
                  >
                    <div className="aspect-video overflow-hidden bg-mint-2">
                      <img src={p.heroImg} alt={p.title} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <span className="text-[11.5px] font-bold uppercase tracking-wide text-teal">{p.category}</span>
                      <h2 className="mt-2 text-[17px] font-bold leading-[1.35] text-azure group-hover:text-teal">{p.title}</h2>
                      <p className="mt-2 text-[14px] leading-[1.55] text-muted">{p.excerpt}</p>
                      <div className="mt-4 flex items-center gap-2 text-[12.5px] text-muted">
                        <span>{p.date}</span>
                        <span className="h-1 w-1 rounded-full bg-muted" />
                        <span>{p.readMins} min read</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </section>

          <Reviews />
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={blogLanes} />
    </>
  );
}
