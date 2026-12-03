/**
 * The /about-us page.
 *
 * Copy is the live page's, verbatim; the people are references into
 * data/doctors.ts rather than copies, so a photo or a qualification line is
 * corrected in one place and every page that shows that doctor follows.
 *
 * That indirection also fixes a defect in the source. On the live page Dr.
 * Junaid's card prints "MBBS,DFM,CCEBDM,MLSMMBBS, MD, DNB, FRCR(UK)…" — Dr.
 * Pramodh's qualifications run into his own, with no space. Rendering from the
 * roster reproduces the page, not the typo.
 *
 * Awards come from data/awards.ts (its five entries are the five the live page
 * carries), testimonials from data/testimonials.ts, and the branch list from
 * data/locations.ts. Nothing about this page is a second copy of any of them.
 */

/**
 * The photographic backdrop every About-family hero uses.
 *
 * One image across the whole set, deliberately: eight different photos made the
 * section read as eight unrelated pages. This is a real Alleviate procedure
 * room whose left half is plain wall, which is exactly where HeroBanner's scrim
 * darkens for the headline. Swapping the set is this one line.
 *
 * No mobile crop is supplied — it is a landscape source, and HeroBanner caps
 * the band height on phones rather than cropping to a portrait it doesn't have.
 */
import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/aboutPage.json";

export const ABOUT_HERO = fromCms(cms, "ABOUT_HERO", "/images/about-clinic.webp");

export const aboutHero = fromCms(cms, "aboutHero", {
  eyebrow: "Alleviate Pain Clinic",
  title: "The Non-Surgical Pain Experts",
  lead:
    "Our aim is to treat pain without surgery and help people suffering from chronic pain regain mobility and enjoy life to the fullest. Our experts use modern techniques that help relieve pain without surgery and create awareness about ‘Pain Management’ as a concept in the country.",
});

export const managementSection = fromCms(cms, "managementSection", {
  eyebrow: "Management Team",
  title: "Founders at the Helm of Alleviate Pain Clinic",
  body: [
    "Our aspiration is to emerge as a prominent leader and preferred provider within the Indian subcontinent, specializing in pain management, spine care, and regenerative medicine.",
    "We are committed to consistently upholding the principles of patient-centric service and adopting a multidisciplinary approach to patient care. Our mission is to make a positive impact on the physical and mental well-being of all those we have the privilege to serve.",
  ],
  /** The three founders, in the order the live page shows them. */
  slugs: ["dr-santoshi-kurada", "dr-swagatesh-bastia", "dr-faraz-ahmed-syed"],
});

export const teamSection = fromCms(cms, "teamSection", {
  eyebrow: "Our Team",
  title: "Non surgical Pain Experts",
  body:
    "Discover breakthrough pain relief at Alleviate, where our non-surgical pain experts specialize in cutting-edge techniques like regenerative medicine and spine care. We go beyond conventional methods, providing effective solutions without surgery. Our mission is to raise awareness about ‘Pain Management,’ offering you a path to relief without surgery.",
  /** The three specialists in the live page's carousel. */
  slugs: ["dr-roshan-adappa", "dr-shubha-v-hegde", "dr-junaid-ahmed-jamadar"],
});

export const awardsSection = fromCms(cms, "awardsSection", {
  eyebrow: "Our Awards",
  title: "Distinguished in Pain Management",
});

export const testimonialsSection = fromCms(cms, "testimonialsSection", {
  eyebrow: "Testimonials",
  title: "Words From Our Patients",
});

export const locateSection = fromCms(cms, "locateSection", {
  title: "Locate Us",
  intro: "Five clinics across Bangalore - pick the one nearest you.",
});

/**
 * The About section of the site, as sibling tiles.
 *
 * The live site links these pages to each other only through the header
 * dropdown, so landing on /media from search is a dead end. Each rebuilt page
 * closes with the rest of the set, minus itself.
 */
const aboutFamily = [
  { href: "/about-us/", label: "About Us", note: "Who we are and how we treat pain without surgery." },
  { href: "/our-team/", label: "Our Team", note: "Every specialist, physiotherapist and nutritionist." },
  { href: "/management-team/", label: "Management Team", note: "The founders, their vision and mission." },
  { href: "/awards/", label: "Awards", note: "Recognition for our work in pain management." },
  { href: "/testimonials/", label: "Testimonials", note: "What our patients say after treatment." },
  { href: "/media/", label: "Media", note: "Press coverage and broadcast appearances." },
  { href: "/video-spotlight/", label: "Video Spotlight", note: "Our latest videos and patient stories." },
  { href: "/fellowship/", label: "Fellowship", note: "Train with us in pain medicine." },
  { href: "/courses/", label: "Courses", note: "Two-day hands-on musculoskeletal ultrasound." },
  { href: "/affiliates/", label: "Affiliates", note: "Our partner clinics in Punjab and Jammu." },
];

/** The four most relevant siblings for `slug`, self excluded. */
export function aboutRelated(slug: string, limit = 4) {
  return aboutFamily.filter((l) => l.href !== `/${slug}/`).slice(0, limit);
}
