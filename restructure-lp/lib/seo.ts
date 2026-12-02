import type { Metadata } from "next";

// The one place that names the site's own address. The canonical host, the
// sitemap, robots.txt and the JSON-LD urls all read it, so a repoint of
// NEXT_PUBLIC_SITE_URL at cutover moves all of them together.
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "https://alleviatepainclinic.com";

export const SITE_NAME = "Alleviate Pain Clinic";

// Only the live domain may invite indexing. Every other host - the new.*
// staging subdomain, any preview deploy - serves noindex.
//
// This matters more than it looks: the rebuild mirrors ~530 of the live site's
// URLs, with self-referencing canonicals and a sitemap listing all of them.
// Left indexable, the staging copy competes with alleviatepainclinic.com for
// that site's own rankings.
//
// Derived from NEXT_PUBLIC_SITE_URL rather than a dedicated NOINDEX flag, so
// there is one switch instead of two that can disagree.
//
// next.config.mjs repeats this host list for the X-Robots-Tag header, because
// a .mjs config cannot import a .ts module. Change the two together.
export const PRODUCTION_HOSTS = new Set(["alleviatepainclinic.com", "www.alleviatepainclinic.com"]);
export const IS_LIVE_DOMAIN = PRODUCTION_HOSTS.has(new URL(SITE_URL).hostname);

// For a page that must stay reachable but out of search results. "follow" so
// the links on it still pass to the indexable pages.
export const NOINDEX_FOLLOW = { index: false, follow: true } as const;

// Therapies the doctors have not yet confirmed for promotion (NMC guidelines
// of 6 Oct 2026, 8.1(vi), audit N30). The pages stay reachable, but they serve
// noindex and stay out of the sitemap. Adipose cell therapy has no page of its
// own, so it is not listed.
// REVIEW: the doctors must confirm or drop each therapy before it is promoted.
export const UNCONFIRMED_THERAPY_PATHS = new Set([
  "/regenerative-medicine-treatment/",
  "/regenerative-medicine-treatment/platelet-rich-plasma-therapy/",
  "/regenerative-medicine-treatment/prolotherapy/",
  "/regenerative-medicine-treatment/stem-cell-therapy/",
  "/ozone/",
]);

// Logo and plain text only: no faces and no rating, because the NMC
// guidelines of 6 Oct 2026 (7.2, 8.1) cover the share card too. 1200x630 is
// the ratio WhatsApp, Facebook and LinkedIn all expect.
export const OG_IMAGE = {
  url: "/og.jpg",
  width: 1200,
  height: 630,
  alt: "Alleviate Pain Clinic logo - non-surgical pain management, 5 clinics in Bengaluru",
};

type PageMetaInput = {
  title: string;
  description?: string;
  // Site-relative and slash-terminated ("/knee-pain/"). Leave it out to keep
  // the layout's "./" canonical, which resolves to the current route.
  path?: string;
  robots?: Metadata["robots"];
};

/**
 * Title, description, canonical, Open Graph and Twitter from one input.
 *
 * WHY: Next merges metadata one key deep. A page that sets only `title` keeps
 * the layout's whole `openGraph` and `twitter` objects, so every shared link
 * showed the home page text. Each page builds all three here instead.
 */
export function pageMeta({ title, description, path, robots }: PageMetaInput): Metadata {
  return {
    title,
    description,
    ...(path && { alternates: { canonical: path } }),
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
      siteName: SITE_NAME,
      url: path ?? "./",
      images: [OG_IMAGE],
    },
    twitter: { card: "summary_large_image", title, description, images: [OG_IMAGE.url] },
    ...(robots && { robots }),
  };
}
