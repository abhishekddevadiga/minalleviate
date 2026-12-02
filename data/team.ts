// Full clinic roster, grouped by role — mirrors the live site's /our-team page.
// Members with a `slug` have a dedicated profile page (see data/doctors.ts) and
// link through; the rest are display-only cards (name + qualifications).
//
// ponytail: supporting-staff lists (physio/nutrition) are name + role only —
// that's all the source page carries. Client trims/edits names as staff change.

import { doctorBySlug } from "@/data/doctors";
import { staffBySlug } from "@/data/staff";

export type TeamMember = {
  name: string;
  /** Qualifications line — omitted for role-only support staff. */
  quals?: string;
  /** Present only for the specialists who have a profile page. */
  slug?: string;
};

export type TeamGroup = {
  category: string;
  members: TeamMember[];
};

export const teamGroups: TeamGroup[] = [
  {
    category: "Pain Management Specialists",
    members: [
      { name: "Dr. Santoshi Kurada", quals: "MBBS, MD, Fellow in Critical Care & Pain Medicine (UK)", slug: "dr-santoshi-kurada" },
      { name: "Dr. Roshan Adappa", quals: "MBBS, MD (Anaesthesiology), FIASP, MMed-Pain Management (UK), EDPM (Belgium)", slug: "dr-roshan-adappa" },
      { name: "Dr. Shubha V Hegde", quals: "MBBS, MD, DNB (Anaesthesia), EDPM-1 (Europe), FIAPM, FIPM, CCEPC", slug: "dr-shubha-v-hegde" },
      { name: "Dr. Tejaswini", quals: "MBBS, MD, Fellowship in Interventional Pain Management (FIPM)", slug: "dr-tejaswini" },
      { name: "Dr. Pravallika Reddy", quals: "MBBS, MD (Anaesthesiology)", slug: "dr-pravallika-reddy" },
      { name: "Dr. Sitara A Y", quals: "MBBS, MD (Anaesthesiology), FIAPM, FCEPC", slug: "dr-sitaara" },
    ],
  },
  {
    category: "Orthopaedicians",
    members: [
      { name: "Dr. Swagatesh Bastia", quals: "MBBS, MS (Ortho), Fellow in Pain Management, Trauma & Orthopaedics (UK)", slug: "dr-swagatesh-bastia" },
      { name: "Dr. Faraz Ahmed Syed", quals: "MBBS, MS (Orthopaedics), AO Spine Surgery Fellow (UK)", slug: "dr-faraz-ahmed-syed" },
    ],
  },
  {
    category: "Interventional Radiologist",
    members: [
      { name: "Dr. Junaid Ahmed Jamadar", quals: "MBBS, MD, DNB, FRCR (UK), EDiR, Dip. ICRI · Fellowship in Fetal Medicine · Fellowship in Interventional Radiology", slug: "dr-junaid-ahmed-jamadar" },
    ],
  },
  {
    category: "Physiotherapists",
    members: [
      { name: "Dr. Priyanka Kumari", slug: "dr-priyanka-kumari" },
      { name: "Dr. Akhila", slug: "dr-akhila" },
      { name: "Dr. Shabi Saiyad", slug: "dr-shabi-saiyad" },
      { name: "Dr. Amayashree P", slug: "dr-amayashree-p" },
      { name: "Dr. Shreyashree B.M.", slug: "dr-shreyashree-b-m" },
      { name: "Dr. Megha Vijayan", slug: "dr-megha-vijayan" },
      { name: "Sinky Sharma", slug: "sinky-sharma" },
      { name: "Dr. Ramanna Bhoyi", slug: "dr-ramanna-bhoyi" },
      { name: "Anjali Vijay", slug: "anjali-vijay" },
      { name: "Sheeba Sharon", slug: "sheeba-sharon" },
      { name: "Sindhu Soma", slug: "sindhu-soma" },
      { name: "Nabanita Chetry", slug: "nabanita-chetry" },
      { name: "Ms. Harini Suresh", slug: "ms-harini-suresh" },
      { name: "P. Sai Harsha", slug: "p-sai-harsha" },
    ],
  },
  {
    category: "Nutritionists",
    members: [
      { name: "Ms. Pooja Shankar", quals: "BSc, MSc, PGDM", slug: "pooja-shankar" },
      { name: "Ms. Shobhitha N D", quals: "BSc, MSc", slug: "ms-shobhitha-n-d" },
      { name: "Ms. Shreenidhi", quals: "BSc, MSc", slug: "ms-shreenidhi" },
      { name: "Ms. Druthi A B", quals: "BSc, MSc", slug: "druthi-a-b" },
    ],
  },
  {
    category: "Pain Psychologist",
    members: [{ name: "Ms. Sonam Manoj", quals: "Pain Psychologist", slug: "ms-sonam-manoj" }],
  },
  {
    category: "Lifestyle Medicine",
    members: [{ name: "Dr. Pramodh", quals: "MBBS, DFM, CCEBDM, MLSM", slug: "dr-pramodh" }],
  },
  {
    category: "Visiting Consultants",
    members: [
      { name: "Dr. Sukumar Sura", quals: "MBBS, MCh - Neurosurgery", slug: "dr-sukumar-sura" },
      { name: "Dr. Mahesh MS", quals: "Orthopaedic Surgeon", slug: "dr-mahesh-ms" },
      { name: "Dr. Karthik Anand", quals: "MBBS, MS (Ortho), Fellow in Arthroscopy & Regenerative Sports Medicine (USA, UK)", slug: "dr-karthik-anand" },
    ],
  },
];

/**
 * One person, resolved across both rosters.
 *
 * Photos live in two places for historical reasons: the ten clinicians with
 * hand-authored profiles carry curated portraits in data/doctors.ts, and the
 * other twenty-four carry their WordPress photo in the generated data/staff.ts.
 * Before this, anything reading only `doctors` fell back to initials for
 * two-thirds of the team even though every face was already on disk.
 *
 * Checks `doctors` first so a curated portrait and bio always win over the
 * migrated one.
 */
export type Person = {
  slug: string;
  name: string;
  /** Qualifications, or the role line when that is all the profile carries. */
  quals?: string;
  img?: string;
  href: string;
};

export function personBySlug(slug: string): Person | undefined {
  const doctor = doctorBySlug(slug);
  if (doctor) {
    return { slug, name: doctor.name, quals: doctor.quals, img: doctor.img, href: `/${slug}/` };
  }
  const staff = staffBySlug(slug);
  if (staff) {
    // Support staff have no qualifications line — the profile's first subheading
    // is their role ("Physiotherapist"), which is what the live roster shows.
    return { slug, name: staff.name, quals: staff.sections[0]?.heading, img: staff.img, href: `/${slug}/` };
  }
  return undefined;
}

/** A roster member merged with whichever profile carries their photo. */
export function resolveMember(m: TeamMember): Person & { hasProfile: boolean } {
  const person = m.slug ? personBySlug(m.slug) : undefined;
  return {
    slug: m.slug ?? "",
    name: m.name,
    // The roster's own qualifications line is the edited one — prefer it.
    quals: m.quals ?? person?.quals,
    img: person?.img,
    href: person?.href ?? "",
    hasProfile: Boolean(person),
  };
}
