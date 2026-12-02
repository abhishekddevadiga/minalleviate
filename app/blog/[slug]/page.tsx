import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogPost from "@/components/blog/BlogPost";
import { blogPosts, postBySlug } from "@/data/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogPosts.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const post = postBySlug((await params).slug);
  if (!post) return {};
  return {
    title: `${post.title} | Alleviate Pain Clinic`,
    description: post.excerpt,
    // `url: "./"` must be repeated here: a page-level openGraph replaces the
    // root object wholesale rather than merging, so omitting it drops og:url.
    openGraph: { title: post.title, description: post.excerpt, images: [post.heroImg], type: "article", url: "./" },
  };
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const post = postBySlug((await params).slug);
  if (!post) notFound();
  return <BlogPost post={post} />;
}
