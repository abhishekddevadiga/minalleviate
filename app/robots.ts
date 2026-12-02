import type { MetadataRoute } from "next";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alleviatepainclinic.com";

// Do NOT add `disallow: "/"` here to keep the staging subdomain out of Google.
// It does the opposite of what it looks like: a blocked URL is never crawled,
// so Googlebot never reads the noindex on it, and anything already indexed
// stays indexed. De-indexing requires that these pages remain crawlable long
// enough for the noindex in app/layout.tsx to be seen on each one.
// https://developers.google.com/search/docs/crawling-indexing/block-indexing
//
// The sitemap stays advertised for the same reason - on a noindexed host it is
// what walks Googlebot through every URL that needs dropping.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl}/sitemap.xml`,
  };
}
