import type { MetadataRoute } from "next";
import { conditionPages } from "@/data/conditionPages";
import { innerConditions } from "@/data/innerConditions";
import { treatments } from "@/data/treatments";
import { locations } from "@/data/locations";
import { clinics, clinicPath } from "@/data/clinics";
import { staffProfiles } from "@/data/staff";
import { contentPages } from "@/data/contentPages";
import { blogPosts, blogCategories } from "@/data/blog";
import { doctors } from "@/data/doctors";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alleviatepainclinic.com";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = [
    { path: "/", priority: 1 },
    { path: "/book/", priority: 0.9 },
    ...locations.map((l) => ({ path: `/${l.slug}/`, priority: 0.9 })),
    ...Object.keys(conditionPages).map((slug) => ({ path: `/${slug}/`, priority: 0.8 })),
    ...innerConditions.map((c) => ({ path: `/${c.parent}/${c.slug}/`, priority: 0.7 })),
    { path: "/treatment/", priority: 0.8 },
    ...treatments.map((t) => ({
      path: t.parent ? `/${t.parent}/${t.slug}/` : `/${t.slug}/`,
      priority: t.kind === "inner" ? 0.6 : 0.8,
    })),
    { path: "/our-clinics/", priority: 0.8 },
    ...clinics.map((c) => ({ path: clinicPath(c), priority: 0.8 })),
    // A content page that is also built as a treatment is 308'd at the root to
    // its hub (next.config redirects), and the treatment entry above already
    // lists it there - listing the root copy too would point Googlebot at a 308.
    ...contentPages
      .filter((c) => !treatments.some((t) => t.slug === c.slug))
      .map((c) => ({ path: `/${c.slug}/`, priority: 0.6 })),
    // Listed by hand: it is a static route with no entry in any data file, so
    // the generated lists above cannot see it.
    { path: "/fellowship/programme/", priority: 0.6 },
    { path: "/our-team/", priority: 0.7 },
    ...doctors.map((d) => ({ path: `/${d.slug}/`, priority: 0.6 })),
    ...staffProfiles
      .filter((s) => !doctors.some((d) => d.slug === s.slug))
      .map((s) => ({ path: `/${s.slug}/`, priority: 0.4 })),
    { path: "/awards/", priority: 0.5 },
    { path: "/blog/", priority: 0.7 },
    ...blogCategories.map((c) => ({ path: `/blog/category/${c.slug}/`, priority: 0.5 })),
    ...blogPosts.map((p) => ({ path: `/blog/${p.slug}/`, priority: 0.6 })),
    { path: "/privacy-policy/", priority: 0.3 },
    { path: "/terms-and-conditions/", priority: 0.3 },
    { path: "/disclaimer/", priority: 0.3 },
  ];
  // Every URL is advertised in its canonical, slash-terminated form so the
  // sitemap matches the <link rel="canonical"> and never points Googlebot at a
  // 308. "/" already ends in a slash, hence the conditional.
  return routes.map((r) => ({
    url: `${siteUrl}${r.path.endsWith("/") ? r.path : `${r.path}/`}`,
    changeFrequency: "monthly" as const,
    priority: r.priority,
  }));
}
