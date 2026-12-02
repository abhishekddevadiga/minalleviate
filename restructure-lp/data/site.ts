// Global site content. In production these are natural CMS candidates.

export const site = {
  name: "Alleviate Pain Clinic",
  /**
   * The general enquiry line. Every CTA that is not tied to a branch reads it
   * from here — the header, the sticky bar, the floating call button, the exit
   * popup, the contact page and the booking form's failure message.
   *
   * The five branch numbers live in data/locations.ts and are NOT this: a
   * location page and its clinic pages pass `location.phone` into the same
   * components, so /whitefield and /whitefield/knee-pain-clinic keep answering
   * on Whitefield's own line.
   *
   * Dialled as +91 80 for the href so the link works from outside India; the
   * "080" form is what the clinic prints, so that is what the page shows.
   */
  phone: "080-25256878",
  phoneHref: "tel:+918025256878",
  clinicList: ["Whitefield", "Indiranagar", "Jayanagar", "Sadashivanagar", "Dasarahalli"],
};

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

/**
 * The footer's "Explore" column — the old site's "Quick Links", which is what
 * people look for down here.
 *
 * "About Us" used to point at /#about, a band on the home page, so the footer
 * link and the header link of the same name went to two different places and
 * the real /about-us page was reachable only from the header dropdown. It now
 * points at the page. Media is listed for the same reason: a visitor looks for
 * it by name. Testimonials is not: /testimonials/ redirects to the home page,
 * because the NMC advertising guidelines ban patient testimonials (audit N02).
 */
export const footerExplore = [
  { label: "Conditions", href: "/conditions/" },
  { label: "Treatments", href: "/treatment/" },
  { label: "About Us", href: "/about-us/" },
  { label: "Our Team", href: "/our-team/" },
  { label: "Awards", href: "/awards/" },
  { label: "Media", href: "/media/" },
  { label: "Blog", href: "/blog/" },
];

export const footerConditions = [
  { label: "Back & Spine", href: "/back-and-spine-pain/" },
  { label: "Neck Pain", href: "/neck-pain/" },
  { label: "Shoulder Pain", href: "/shoulder-pain/" },
  { label: "Knee Pain", href: "/knee-pain/" },
  { label: "Headaches", href: "/headaches/" },
];

/**
 * Social profiles, as the old site's footer listed them — the new footer had
 * none at all, so the clinic's channels were unreachable from the site.
 *
 * The YouTube handle is NOT the one the old site links to. Its
 * @alleviatepainmanagement2656 now returns 404: the channel was renamed and
 * every link to it on the old site was left pointing at a dead page. Verified
 * live at the handle below.
 *
 * These also feed the sameAs array in the organisation JSON-LD, which is how
 * search engines tie the site to the channels — so a dead handle there was
 * costing more than a broken click.
 */
export const socialLinks = [
  { label: "YouTube", href: "https://www.youtube.com/@alleviatepainclinic" },
  { label: "Instagram", href: "https://www.instagram.com/alleviatepainclinic/" },
  { label: "Facebook", href: "https://www.facebook.com/alleviatepainclinic" },
  { label: "LinkedIn", href: "https://www.linkedin.com/company/alleviate-pain-management-center/" },
  { label: "X", href: "https://x.com/alleviateclinic" },
];
