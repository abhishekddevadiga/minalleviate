import type { Metadata } from "next";
import { notFound } from "next/navigation";
import BlogIndex from "@/components/blog/BlogIndex";
import { blogPosts, blogCategories } from "@/data/blog";

export const dynamicParams = false;

export function generateStaticParams() {
  return blogCategories.map((c) => ({ category: c.slug }));
}

function categoryLabel(slug: string) {
  return blogCategories.find((c) => c.slug === slug)?.label;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const label = categoryLabel((await params).category);
  if (!label) return {};
  return {
    title: `${label} Articles | Alleviate Pain Clinic Blog`,
    description: `Expert articles on ${label.toLowerCase()} - causes, symptoms and non-surgical treatment from Alleviate Pain Clinic, Bangalore.`,
  };
}

export default async function CategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;
  const label = categoryLabel(category);
  if (!label) notFound();
  const posts = blogPosts.filter((p) => p.categorySlug === category);
  return (
    <BlogIndex
      title={`${label} Articles`}
      intro={`Guides and answers on ${label.toLowerCase()} from our pain specialists.`}
      posts={posts}
      activeCategory={category}
    />
  );
}
