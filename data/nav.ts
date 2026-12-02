// The site's navigation tree, built from the content data rather than hand-kept
// in sync with it. Three levels deep: a header item, its sections, and the pages
// inside each section — so every condition, procedure and clinic page is
// reachable from the header instead of only from its hub.
//
// Nothing here imports site.ts, and none of the data files below import this
// one, so there is no cycle.

import { conditionPages } from "@/data/conditionPages";
import { innerByParent } from "@/data/innerConditions";
import { treatmentHubs, standaloneTreatments, treatmentsByParent } from "@/data/treatments";
import { locations } from "@/data/locations";
import { clinics, clinicPath } from "@/data/clinics";

export type NavNode = {
  label: string;
  href: string;
  children?: NavNode[];
};

/** Conditions → the ten hubs → each hub's sub-conditions. */
export const conditionsNav: NavNode = {
  label: "Conditions",
  href: "/conditions/",
  children: Object.values(conditionPages).map((c) => {
    const subs = innerByParent(c.slug);
    return {
      label: c.breadcrumb,
      href: `/${c.slug}/`,
      ...(subs.length ? { children: subs.map((s) => ({ label: s.name, href: `/${s.parent}/${s.slug}/` })) } : {}),
    };
  }),
};

/** Treatments → hubs (with their procedures) then the standalone therapies. */
export const treatmentsNav: NavNode = {
  label: "Treatments",
  href: "/treatment/",
  children: [
    ...treatmentHubs.map((h) => {
      const subs = treatmentsByParent(h.slug);
      return {
        label: h.name,
        href: `/${h.slug}/`,
        ...(subs.length ? { children: subs.map((s) => ({ label: s.name, href: `/${s.parent}/${s.slug}/` })) } : {}),
      };
    }),
    ...standaloneTreatments.map((t) => ({ label: t.name, href: `/${t.slug}/` })),
  ],
};

/** Clinics → the five branches → that branch's condition-specific pages. */
export const clinicsNav: NavNode = {
  label: "Clinics",
  href: "/our-clinics/",
  children: locations.map((l) => {
    const branch = clinics.filter((c) => c.area === l.slug);
    return {
      label: l.name,
      href: `/${l.slug}/`,
      ...(branch.length ? { children: branch.map((c) => ({ label: c.name, href: clinicPath(c) })) } : {}),
    };
  }),
};

/** Everything about the clinic itself, which would otherwise crowd the bar. */
export const aboutNav: NavNode = {
  label: "About",
  href: "/about-us/",
  children: [
    { label: "About Us", href: "/about-us/" },
    { label: "Our Team", href: "/our-team/" },
    { label: "Management Team", href: "/management-team/" },
    { label: "Awards", href: "/awards/" },
    { label: "Testimonials", href: "/testimonials/" },
    { label: "Media", href: "/media/" },
    { label: "Video Spotlight", href: "/video-spotlight/" },
    { label: "Fellowship", href: "/fellowship/" },
    // Courses is deliberately absent: /fellowship is the landing page for both
    // things we teach and carries a tile straight to it, so listing it here as
    // well made the dropdown eleven items deep for no extra reach.
    { label: "Affiliates", href: "/affiliates/" },
    { label: "Blog", href: "/blog/" },
  ],
};

/** Header nav. Seven items is what the bar holds before it wraps. */
export const mainNav: NavNode[] = [
  { label: "Home", href: "/" },
  conditionsNav,
  treatmentsNav,
  clinicsNav,
  { label: "Doctors", href: "/our-team/" },
  aboutNav,
  // Contact takes the top-level slot Blog held: it is the only item here a
  // patient goes looking for mid-decision, and Blog reads fine one level down.
  { label: "Contact Us", href: "/contact-us/" },
];
