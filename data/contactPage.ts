// Authored content for /contact-us.
//
// The page this replaces was a WordPress dump carried over by
// scripts/migrate-pages.mjs, and it had an off-by-one fault: every branch
// heading sat above the NEXT branch's address, so all five clinics printed the
// wrong location. Nothing here repeats that, because nothing here holds a
// branch address at all — the Bengaluru NAP blocks are rendered straight from
// data/locations.ts, which is the same source the branch pages, the footer and
// the JSON-LD already use. Correct by construction rather than by proofreading.
//
// contentPages.ts still carries a `contact-us` entry (it is generated — do not
// hand-edit it), but app/[slug]/page.tsx dispatches this slug to
// components/page/ContactPage.tsx before it reaches the MigratedPage branch.

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/contactPage.json";
import type { Faq } from "@/data/conditionPages";

/** Headline figures under the hero. */
export type ContactStat = { value: string; label: string };

/**
 * ⚠️ Two of these are client-supplied marketing claims, not figures anything in
 * this repo can verify:
 *   • "1,00,000+ patients treated" — already published sitewide; the same
 *     number data/conditionPages.ts carries as `patientsTreated`.
 *   • "50,000+ surgeries avoided" — appears only on the client's live
 *     WordPress contact page. Worth confirming before this replaces it.
 * The other two are checkable: five branches are in data/locations.ts, and the
 * 4.8/1000+ is the site-wide Google badge in data/conversion.ts.
 */
export const contactStats: ContactStat[] = fromCms(cms, "contactStats", [
  { value: "1,00,000+", label: "patients treated" },
  { value: "4.8 / 5", label: "from 1,000+ Google reviews" },
  { value: "5", label: "clinics across Bengaluru" },
  { value: "50,000+", label: "surgeries avoided" },
]);

/** A clinic we work with but do not run. */
export type AssociatedLocation = {
  name: string;
  address: string;
  phone: string;
  phoneHref: string;
  network: string;
};

/**
 * Punjab clinics reached through the Amandeep Hospital network — associates,
 * not Alleviate branches, which is why they are kept well clear of the five
 * Bengaluru cards and out of every "5 clinics" count.
 *
 * Addresses and numbers are the client's old-site versions, which are internally
 * consistent. The current live page is not: it labels "Pathankot" with Amritsar's
 * address, drops Amritsar entirely, and adds a Jammu clinic (Nh1, Chowk, Greater
 * Kailash, J&K 180011) with no phone that appears nowhere else. Jammu is left off
 * here rather than published unverified — add a fourth entry if the client
 * confirms it. No hours were ever published for any of these; omitted, not guessed.
 */
export const associatedLocations: AssociatedLocation[] = fromCms(cms, "associatedLocations", [
  {
    name: "Amritsar",
    address: "Grand Trunk Rd, Model Town, Rani Ka Bagh, Mohindra Colony, Amritsar, Punjab 143001",
    phone: "+91 75270 00036",
    phoneHref: "tel:+917527000036",
    network: "Amandeep Hospital",
  },
  {
    name: "Pathankot",
    address: "Dalhousie Rd, Mamun, Pathankot, Punjab 145001",
    phone: "+91 97810 50999",
    phoneHref: "tel:+919781050999",
    network: "Amandeep Hospital",
  },
  {
    name: "Tarn Taran",
    address: "Amritsar Rd, Shri Chander Colony, Tarn Taran Sahib, Punjab 143401",
    phone: "+91 62806 48821",
    phoneHref: "tel:+916280648821",
    network: "Amandeep Hospital",
  },
]);

/** Questions people ask before they get in touch, not after they arrive. */
export const contactFaqs: Faq[] = fromCms(cms, "contactFaqs", [
  {
    q: "Do I need an appointment, or can I walk in?",
    a: "An appointment is recommended so a specialist is free to see you at your chosen time. Call ahead or use the form on this page and our team will fit you into the clinic's schedule.",
  },
  {
    q: "What should I bring to my first consultation?",
    a: "Any relevant scans, X-rays, prior prescriptions, and a note of the treatments you have already tried. If you don't have reports yet, come anyway - the doctor will advise what's needed.",
  },
  {
    q: "Is the treatment really non-surgical?",
    a: "Alleviate's focus is non-surgical, interventional pain management - PRP, prolotherapy, nerve blocks, radiofrequency ablation and physiotherapy. Whether it is right for you depends on your diagnosis, which the doctor confirms at consultation.",
  },
  {
    q: "Can I choose which clinic I'm treated at?",
    a: "Yes. Pick whichever of the five Bengaluru clinics is most convenient - the doctors and the treatment options are consistent across all of them. The form on this page lets you name a preference.",
  },
  {
    q: "How soon will someone call me back?",
    a: "We usually call back within one business day, Monday to Saturday. If you would rather not wait, call the front desk or message us on WhatsApp and we'll answer during clinic hours.",
  },
  {
    q: "Is this line for medical emergencies?",
    a: "No. For a medical emergency, call your local emergency services or go to the nearest hospital's emergency department rather than waiting for a callback from us.",
  },
]);
