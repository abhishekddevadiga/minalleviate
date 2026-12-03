/**
 * The /affiliates page — the Amandeep Hospital partnership and its four
 * north-India clinics.
 *
 * The text scrape kept the two opening paragraphs and the four addresses, then
 * lost everything that made the page useful: the five PRP benefit cards with
 * their icons, the phone number for each clinic, and the link to Amandeep
 * itself. A reader could see that four clinics existed but not call one.
 */

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/affiliates.json";
export const affiliatesHero = fromCms(cms, "affiliatesHero", {
  eyebrow: "Affiliates",
  title: "Your Non-Surgical Pain Specialists",
  /**
   * The partner's mark, client-supplied.
   *
   * It replaces the old site's Frame-51.png, whose wordmark is white — drawn
   * for a dark background — so on this page's cream panel the band read as an
   * empty rectangle with a shield at one end. That asset also carried the NABH
   * accreditation badge, which this one does not; dropping it was the client's
   * call.
   */
  img: "/images/amandeep-hospitals.png",
  imgAlt: "Amandeep Hospitals",
  imgWidth: 940,
  imgHeight: 212,
});

export const whoWeAre = fromCms(cms, "whoWeAre", {
  heading: "Who We Are",
  body:
    "Amandeep Hospital & Alleviate Pain Clinic is committed to delivering non-surgical and safe solutions for chronic pain management. The advanced pain management techniques we use help people with back, spine, joint, and hip pain improve their quality of life and regain mobility.",
});

export const whyChooseUs = fromCms(cms, "whyChooseUs", {
  heading: "Why Choose Us?",
  body:
    "Our team of professionals specializes in Platelet-Rich Plasma (PRP) therapy, an innovative and advanced treatment that decreases or completely abolishes pain without a surgical procedure. With over nine years of using PRP to treat chronic pain, our team has the skills you need for an accurate and effective experience at a great price.",
});

export const prpSection = fromCms(cms, "prpSection", {
  heading: "PRP is right for you for these reasons",
  img: "/wp-content/uploads/2024/11/image-9.png",
});

/** The five benefit cards. `icon` is the source's own line-art glyph. */
export const prpBenefits = fromCms(cms, "prpBenefits", [
  {
    icon: "/wp-content/uploads/2024/11/syringe.png",
    title: "Precise Image-Guided Injection Procedures",
    body: "Enjoy pain relief without undergoing invasive procedures.",
  },
  {
    icon: "/wp-content/uploads/2024/11/no-vaccines.png",
    title: "No Anesthesia",
    body: "Minimizes risk and ensures quicker recovery times.",
  },
  {
    icon: "/wp-content/uploads/2024/11/affordable.png",
    title: "Highly Affordable",
    body: "A cost-effective alternative to surgery, making pain relief accessible.",
  },
  {
    icon: "/wp-content/uploads/2024/11/time.png",
    title: "Long-Term Results",
    body:
      "PRP can delay the need for surgery for an extended period, improving your mobility and quality of life.",
  },
  {
    icon: "/wp-content/uploads/2024/11/shield.png",
    title: "Safe for All Patients",
    body: "PRP is a safe option even for those with a history of other medical conditions.",
  },
]);

export const punjabSection = fromCms(cms, "punjabSection", {
  eyebrow: "Our Clinics In Punjab",
  heading: "Associated with Amandeep Hospital: Your Personalized Healthcare Network",
  partnerHref: "https://amandeephospital.org/",
  /**
   * The same mark the page opens with, so the two do not disagree.
   *
   * The wider lockup carrying the Ujala Cygnus partnership line is still on
   * disk at /images/amandeep-ujala-cygnus.png if it is wanted back here.
   */
  logo: "/images/amandeep-hospitals.png",
  logoAlt: "Amandeep Hospitals",
  logoWidth: 940,
  logoHeight: 212,
});

/**
 * `tel` is the digits-only dial string; `phone` is what the page prints. The
 * source stores these already formatted and inconsistently spaced
 * ("+91 9622 9650 50"), so the two are kept apart rather than derived.
 */
export const partnerClinics = fromCms(cms, "partnerClinics", [
  {
    name: "Amritsar",
    address: "Grand Trunk Rd, Model Town, Rani Ka Bagh, Mohindra Colony, Amritsar, Punjab 143001",
    phone: "+91 75270 00036",
    tel: "+917527000036",
  },
  {
    name: "Pathankot",
    address: "Dalhousie Road, Mamun, Pathankot, Punjab 145001",
    phone: "+91 97810 50999",
    tel: "+919781050999",
  },
  {
    name: "Tarn Taran",
    address: "FW3G+GPW, Amritsar Rd, Shri Chander Colony, Tarn Taran Sahib, Punjab 143401",
    phone: "+91 62806 48821",
    tel: "+916280648821",
  },
  {
    name: "Jammu",
    address: "Nh1, Chowk, Greater Kailash, Jammu, Jammu and Kashmir 180011",
    phone: "+91 96229 65050",
    tel: "+919622965050",
  },
]);
