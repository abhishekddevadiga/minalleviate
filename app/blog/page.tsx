import type { Metadata } from "next";
import BlogIndex from "@/components/blog/BlogIndex";
import { blogPosts } from "@/data/blog";

export const metadata: Metadata = {
  title: "Pain Management Blog | Alleviate Pain Clinic",
  description:
    "Expert articles on non-surgical treatment of back, knee, neck, shoulder and chronic pain - from the specialists at Alleviate Pain Clinic, Bangalore.",
};

export default function BlogHome() {
  return (
    <BlogIndex
      title="The Alleviate Blog"
      intro="Evidence-based guides on non-surgical pain management - written by our pain specialists to help you understand your pain and your options."
      posts={blogPosts}
    />
  );
}
