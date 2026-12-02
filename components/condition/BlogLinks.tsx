import Link from "next/link";
import { Photo } from "@/components/ui/Photo";
import { ArrowUpRight } from "@/components/icons";
import { blogsForCondition } from "@/data/conditionLinks";

/**
 * The blog posts written about this condition, after the clinic locations and
 * before the FAQ (the client's running order, 21 Nov 2026). Posts come from
 * blogsForCondition, so a new post on the hub's category appears by itself.
 * Renders nothing when the hub has no posts.
 */
export default function BlogLinks({ hubSlug, name }: { hubSlug: string; name: string }) {
  const posts = blogsForCondition(hubSlug);
  if (!posts.length) return null;
  return (
    <section data-testid="blog-links" className="reveal-section border-t border-card-border bg-white py-[72px] max-[600px]:py-[48px]">
      <div className="mx-auto max-w-content px-6">
        <h2 className="text-[30px] font-extrabold tracking-[-.5px] text-azure max-[600px]:text-[24px]">
          Read more about {name.toLowerCase()}
        </h2>
        <ul className="mt-8 grid grid-cols-3 gap-5 max-[900px]:grid-cols-1">
          {posts.map((b) => (
            <li key={b.slug}>
              <Link
                href={`/blog/${b.slug}/`}
                className="hover-lift group flex h-full gap-4 rounded-[16px] border border-card-border bg-cream p-4 transition-colors hover:border-teal"
              >
                <Photo
                  src={b.heroImg}
                  alt=""
                  label={b.category}
                  className="h-[84px] w-[104px] shrink-0 rounded-[12px]"
                  sizes="104px"
                />
                <span className="flex min-w-0 flex-col">
                  <span className="text-[15.5px] font-bold leading-[1.4] text-azure group-hover:text-teal">{b.title}</span>
                  <span className="mt-auto inline-flex items-center gap-1 pt-2 text-[13.5px] font-bold text-teal">
                    Read the article
                    <ArrowUpRight size={14} />
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
