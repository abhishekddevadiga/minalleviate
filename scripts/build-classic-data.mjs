import fs from 'fs';
const SD = process.argv[2];
const THEME = '/wp-content/themes/astra/assets/landing/images/';
const local = u => {
  if (!u) return u;
  let p; try { p = decodeURIComponent(new URL(u).pathname); } catch { return u; }
  return p.startsWith(THEME) ? '/images/lp/' + p.split('/').pop() : p;
};
const clean = s => (s || '').replace(/\s+/g, ' ').trim();
// The flip-card back repeats its own title before the copy; drop the echo.
const backCopy = (name, back) => clean((back || '').replace(new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*'), ''));

const SLUGS = {
  'lp-back-pain': 'back-pain',
  'lp-knee-pain': 'knee-pain',
  'lp-shoulder-and-neck-pain': 'shoulder-and-neck-pain',
};

const pages = {};
for (const [file, slug] of Object.entries(SLUGS)) {
  const d = JSON.parse(fs.readFileSync(`${SD}/${file}.content.json`, 'utf8'));
  pages[slug] = {
    slug,
    hero: {
      bgDesktop: local(d.hero.bgDesktop),
      bgMobile: local(d.hero.bgMobile),
      h1Lead: clean(d.hero.h1Lead),
      h1Rest: clean(d.hero.h1Rest),
      sub: clean(d.hero.sub),
      buttons: d.hero.buttons.map(b => ({ label: clean(b.label), href: b.href })),
      scroll: clean(d.hero.scroll),
    },
    lead: { pill: clean(d.formSection.pill), h2: clean(d.formSection.h2), para: clean(d.formSection.para) },
    keyFeatures: { pill: clean(d.keyFeatures.pill), h2: clean(d.keyFeatures.h2),
      items: d.keyFeatures.items.map(i => ({ icon: local(i.icon), text: clean(i.text) })) },
    testimonials: { pill: clean(d.testimonials.pill), h2: clean(d.testimonials.h2),
      items: d.testimonials.items.map(i => ({ poster: local(i.poster), video: local(i.video), caption: clean(i.caption) })) },
    approach: { pill: clean(d.approach.pill), h2: clean(d.approach.h2),
      items: d.approach.items.map(i => ({ icon: local(i.icon), text: clean(i.text) })) },
    process: { pill: clean(d.process.pill), h2: clean(d.process.h2),
      steps: d.process.steps.map(s => ({ icon: local(s.icon), num: clean(s.num), title: clean(s.title) })) },
    conditions: { pill: clean(d.conditions.pill), h2: clean(d.conditions.h2),
      items: d.conditions.items.map(c => ({ img: local(c.img), name: clean(c.name), body: backCopy(clean(c.name), c.back) })) },
    treatments: { pill: clean(d.treatments.pill), h2: clean(d.treatments.h2),
      items: d.treatments.tabs.map((t, i) => ({ icon: local(t.icon), name: clean(t.name),
        img: local((d.treatments.panels.find(p => p.id === t.id) || d.treatments.panels[i] || {}).img) })) },
    doctors: { pill: clean(d.doctors.pill), h2: clean(d.doctors.h2),
      items: d.doctors.items.map(x => ({ img: local(x.img), name: clean(x.name), creds: clean(x.creds) })),
      cta: d.doctors.cta ? { label: clean(d.doctors.cta.label), href: d.doctors.cta.href } : null },
    awards: { pill: clean(d.awards.pill), h2: clean(d.awards.h2),
      items: d.awards.items.map(a => ({ img: local(a.img), title: clean(a.title) })) },
    faqs: { pill: clean(d.faqs.pill), h2: clean(d.faqs.h2),
      items: d.faqs.items.map(f => ({ q: clean(f.q), a: clean(f.a), hidden: !!f.hidden })),
      moreLabel: d.faqs.cta ? clean(d.faqs.cta) : null },
    contact: { pill: clean(d.contact.pill), h2: clean(d.contact.h2), img: local(d.contact.img) },
    // Per page, not shared: the shoulder page's footer carries the form
    // section's copy rather than the standard blurb (see docs/lp-classic.md).
    footerBlurb: (d.footer.blurb || '').split(/<br\s*\/?>/i).map(clean).filter(Boolean),
  };
}

const ts = `// GENERATED from the live WordPress landing pages — see docs/lp-classic.md.
// Content only; the section components live in components/landing-classic/.

export type ClassicIconItem = { icon: string; text: string };
export type ClassicHeading = { pill: string; h2: string };
export type ClassicCta = { label: string; href: string } | null;

export type ClassicLandingPage = {
  slug: string;
  hero: {
    bgDesktop: string;
    bgMobile: string;
    /** Cyan first line. */
    h1Lead: string;
    /** White remainder of the headline. */
    h1Rest: string;
    sub: string;
    buttons: { label: string; href: string }[];
    scroll: string;
  };
  lead: ClassicHeading & { para: string };
  keyFeatures: ClassicHeading & { items: ClassicIconItem[] };
  testimonials: ClassicHeading & { items: { poster: string; video: string; caption: string }[] };
  approach: ClassicHeading & { items: ClassicIconItem[] };
  process: ClassicHeading & { steps: { icon: string; num: string; title: string }[] };
  conditions: ClassicHeading & { items: { img: string; name: string; body: string }[] };
  treatments: ClassicHeading & { items: { icon: string; name: string; img: string }[] };
  doctors: ClassicHeading & { items: { img: string; name: string; creds: string }[]; cta: ClassicCta };
  awards: ClassicHeading & { items: { img: string; title: string }[] };
  faqs: ClassicHeading & {
    items: { q: string; a: string; /** Behind the "View More" button until it is clicked. */ hidden: boolean }[];
    /** Label of that button, or null when nothing is hidden (knee-pain). */
    moreLabel: string | null;
  };
  contact: ClassicHeading & { img: string };
  /** Footer blurb lines. Per page — see the note in build-classic-data.mjs. */
  footerBlurb: string[];
};

export const classicLandingPages: Record<string, ClassicLandingPage> = ${JSON.stringify(pages, null, 2)};

/**
 * Chrome shared by all three pages: header, footer, exit popup, sticky tab.
 *
 * The strings are the landing pages' own, which is why this does not reuse
 * data/site.ts — the campaign pages write the phone number without its internal
 * space and spell the branch "Sadashiva Nagar" where the main site spells it
 * "Sadashivanagar". Reconciling them here would be a content change, not a copy.
 */
export const classicSite = {
  logo: "/wp-content/uploads/2025/07/logo.webp",
  phone: "+91 9620244761",
  phoneHref: "tel:+919620244761",
  email: "help@alleviatepain.in",
  /** Two columns in the footer, exactly as the original splits them. */
  branchColumns: [
    ["Whitefield", "Indiranagar", "Dasarahalli"],
    ["Jayanagar", "Sadashiva Nagar"],
  ],
  /** Options of the "Select Branch" dropdown, in the original's order. */
  branchOptions: ["Sadashiva Nagar", "Indiranagar", "Dasarahalli", "Jayanagar", "Whitefield"],
  locateHeading: "Locate Us",
  /** Plain text on the original, not links. */
  footerLegal: ["Privacy Policy", "Terms and Conditions"],
  stickyTab: "Book An Appointment",
  exitPopup: {
    img: "/wp-content/uploads/2025/08/doctor-icon.png",
    title: ["Wait! Don\u2019t", "Leave in Pain!"],
    body: "We\u2019re just call away from helping you live pain-free.",
    callLine: "Call now for a consultation 080-25256878",
    ctaLabel: "Call Us Now",
    ctaHref: "tel:08025256878",
    footnote: "Limited Slots Available Today",
  },
} as const;
`;
fs.writeFileSync('data/landingClassic.ts', ts);
console.log('wrote data/landingClassic.ts', ts.length, 'bytes');
