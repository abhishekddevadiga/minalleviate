// Global site content. The editable part (phone, WhatsApp, footer, social
// links) is managed in Sanity's "Site settings"; data/local/site.ts holds the
// copy used when Sanity is not connected.

import { withCms } from "@/lib/cms";
import { localSite } from "@/data/local/site";
// Written by scripts/sanity-pull.mjs at build time; `{}` when not connected.
import cmsSite from "@/data/cms/site.json";

const settings = withCms(localSite, cmsSite);

/** "080-25256878" -> "tel:+918025256878". Dialled with +91 so the link works from outside India. */
export function telHref(phone: string): string {
  let d = phone.replace(/[^\d+]/g, "");
  if (d.startsWith("+")) return `tel:${d}`;
  if (d.startsWith("91") && d.length === 12) return `tel:+${d}`;
  d = d.replace(/^0/, "");
  return `tel:+91${d}`;
}

export const site = {
  name: settings.name,
  /** The general enquiry line (see data/local/site.ts). Branch numbers are on the clinics. */
  phone: settings.phone,
  phoneHref: telHref(settings.phone),
  whatsappNumber: settings.whatsappNumber.replace(/\D/g, ""),
  footerBlurb: settings.footerBlurb,
  clinicList: ["Whitefield", "Indiranagar", "Jayanagar", "Sadashivanagar", "Dasarahalli"],
};

export const footerExplore = settings.footerExplore;
export const footerConditions = settings.footerConditions;
export const socialLinks = settings.socialLinks;

export type NavLink = { label: string; href: string };
export type NavItem = NavLink & { children?: NavLink[] };

// Dropdown: one link per condition landing page.
export const conditionMenu: NavLink[] = [
  { label: "Back & Spine Pain", href: "/back-and-spine-pain/" },
  { label: "Neck Pain", href: "/neck-pain/" },
  { label: "Shoulder Pain", href: "/shoulder-pain/" },
  { label: "Knee Pain", href: "/knee-pain/" },
  { label: "Elbow Pain", href: "/elbow-pain/" },
  { label: "Hand & Wrist Pain", href: "/hand-and-wrist-pain/" },
  { label: "Hip Pain", href: "/hip-pain/" },
  { label: "Foot & Ankle Pain", href: "/foot-and-ankle-pain/" },
  { label: "Headaches", href: "/headaches/" },
  { label: "Chronic Pain", href: "/chronic-pain/" },
];

// Dropdown: the treatment hubs, plus the two supporting therapies patients ask
// for by name. Each hub page lists its own procedures, and /treatment indexes
// everything, so the menu stays short.
export const treatmentMenu: NavLink[] = [
  { label: "All Treatments", href: "/treatment/" },
  { label: "Injections & Nerve Blocks", href: "/non-surgical-injections-and-blocks/" },
  { label: "Regenerative Medicine", href: "/regenerative-medicine-treatment/" },
  { label: "Radiofrequency Ablation", href: "/radiofrequency-ablation/" },
  { label: "Endoscopic Spine Procedures", href: "/endoscopic-spine-procedure/" },
  { label: "Discography", href: "/discography/" },
  { label: "Physiotherapy", href: "/physiotherapy/" },
];

// Primary header nav (home page — anchors jump to in-page sections).
export const homeNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Conditions", href: "/#conditions", children: conditionMenu },
  { label: "Treatments", href: "/treatment/", children: treatmentMenu },
  { label: "How It Works", href: "/#how" },
  { label: "Doctors", href: "/our-team/" },
  { label: "Awards", href: "/awards/" },
  { label: "Clinics", href: "/#locations" },
  { label: "Blog", href: "/blog/" },
];

// Header nav used on condition sub-pages (links back to home sections).
export const conditionNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Conditions", href: "/#conditions", children: conditionMenu },
  { label: "Treatments", href: "/treatment/", children: treatmentMenu },
  { label: "About", href: "/#about" },
  { label: "Doctors", href: "/our-team/" },
  { label: "Awards", href: "/awards/" },
  { label: "Blog", href: "/blog/" },
];
