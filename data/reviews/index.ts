// Server-side loader for the client's master reviews (data/reviews/master.json).
//
// WHY server only: the JSON is ~650 KB. Import this file from server components
// only. Never import it (or master.json) from a "use client" file, or the whole
// thing ships to every visitor's browser. Pick the few reviews on the server and
// pass them down as props.
import raw from "./master.json";
// The same list as edited in Sanity ("Patient review"), written by
// scripts/sanity-pull.mjs at build time; `[]` when Sanity is not connected.
import cmsReviews from "@/data/cms/reviews.json";
import { AD_FLAGGED, AD_FLAGGED_IN_REVIEWS } from "@/data/landingV2/adSafe";
import { doctors } from "@/data/doctors";
import { staffProfiles } from "@/data/staff";
import { teamGroups } from "@/data/team";

export type MasterReview = {
  id: number;
  branch: string | null;
  name: string | null;
  date: string | null;
  rating: number;
  text: string;
  strength: string | null;
  primaryCondition: string | null;
  secondaryCondition: string | null;
  bodyPart: string | null;
  prp: boolean;
  regenerative: boolean;
  suitableForWebsite: string | null;
};

const all = ((cmsReviews as unknown[]).length ? cmsReviews : raw) as MasterReview[];

export const CONDITION_SLUGS = [
  "back-and-spine-pain",
  "neck-pain",
  "shoulder-pain",
  "knee-pain",
  "elbow-pain",
  "hand-and-wrist-pain",
  "hip-pain",
  "foot-and-ankle-pain",
  "headaches",
  "chronic-pain",
] as const;
export type ConditionSlug = (typeof CONDITION_SLUGS)[number];

/**
 * Column O ("Primary Condition") -> site slug. `null` = generic value: route by
 * Body Part (column R) when that is unambiguous, else leave unassigned.
 * Values not listed here (Not Mentioned, empty, Facial Pain) are unassigned.
 */
export const PRIMARY_TO_SLUG: Record<string, ConditionSlug | null> = {
  "Knee Pain": "knee-pain",
  "Meniscus Tear": "knee-pain",
  "Back Pain": "back-and-spine-pain",
  "Lower Back Pain": "back-and-spine-pain",
  "Upper Back Pain": "back-and-spine-pain",
  "Slip Disc / Disc Problem": "back-and-spine-pain",
  Sciatica: "back-and-spine-pain",
  "Coccyx / Tailbone Pain": "back-and-spine-pain",
  "Neck Pain": "neck-pain",
  "Shoulder Pain": "shoulder-pain",
  "Rotator Cuff Injury": "shoulder-pain",
  "Hip Pain": "hip-pain",
  "Ankle / Foot Pain": "foot-and-ankle-pain",
  "Wrist / Hand Pain": "hand-and-wrist-pain",
  "Elbow Pain": "elbow-pain",
  "Tennis Elbow": "elbow-pain",
  "Headache / Migraine": "headaches",
  "Chronic Pain": "chronic-pain",
  // Generic: decided by body part.
  Osteoarthritis: null,
  Arthritis: null,
  "Ligament Injury": null,
  "Sports Injury": null,
  Fracture: null,
  "Muscle Pain": null,
  "Neuropathic Pain": null,
};

/** Body Part (column R) tokens -> slug. Joints / Nerve / Face are too vague, ignored. */
const BODY_PART_TO_SLUG: Record<string, ConditionSlug> = {
  Knee: "knee-pain",
  "Knee/Joint": "knee-pain",
  Back: "back-and-spine-pain",
  "Lower Back": "back-and-spine-pain",
  "Upper Back": "back-and-spine-pain",
  Spine: "back-and-spine-pain",
  Tailbone: "back-and-spine-pain",
  "Leg/Sciatic Nerve": "back-and-spine-pain",
  Neck: "neck-pain",
  Shoulder: "shoulder-pain",
  Hip: "hip-pain",
  "Ankle/Foot": "foot-and-ankle-pain",
  "Wrist/Hand": "hand-and-wrist-pain",
  Elbow: "elbow-pain",
  Head: "headaches",
};

function slugOf(r: MasterReview): ConditionSlug | null {
  if (!r.primaryCondition || !(r.primaryCondition in PRIMARY_TO_SLUG)) return null;
  const direct = PRIMARY_TO_SLUG[r.primaryCondition];
  if (direct) return direct;
  const slugs = new Set(
    (r.bodyPart ?? "")
      .split(",")
      .map((t) => BODY_PART_TO_SLUG[t.trim()])
      .filter(Boolean),
  );
  return slugs.size === 1 ? [...slugs][0] : null;
}

/**
 * WHY: Google Ads healthcare policy lists PRP and stem-cell therapy as
 * speculative treatments, and ads (or their landing pages) get disapproved for
 * cure / guarantee claims and quoted success percentages. Paid-ad landing pages
 * must therefore only show reviews with none of these.
 *
 * The words are not listed here. They are the one list in
 * data/landingV2/adSafe.ts, which the landing copy and the video titles are
 * held to as well, plus the two terms that file flags in a review only.
 * "best" drops a review whatever it is said of ("best clinic", "all the
 * best"): too broad, which is the safe direction.
 */
export const AD_UNSAFE_TERMS: RegExp[] = [AD_FLAGGED, AD_FLAGGED_IN_REVIEWS];

export const isAdSafe = (r: MasterReview) =>
  r.rating === 5 &&
  !r.prp &&
  !r.regenerative &&
  !AD_UNSAFE_TERMS.some((re) => re.test(r.text));

// "A — Excellent..." -> 0 ... "F — ..." -> 5; unknown last.
const strengthRank = (r: MasterReview) => (r.strength ? r.strength.charCodeAt(0) - 65 : 99);
const READABLE_MAX = 600; // chars; longer reviews sort last within a tier

function compare(a: MasterReview, b: MasterReview) {
  return (
    strengthRank(a) - strengthRank(b) ||
    b.rating - a.rating ||
    Number(a.text.length > READABLE_MAX) - Number(b.text.length > READABLE_MAX) ||
    a.id - b.id
  );
}

export type ReviewOpts = {
  limit?: number;
  minRating?: number;
  adSafe?: boolean;
  /** Top the list up to this many with generic (no condition named) reviews. */
  fill?: number;
};

/**
 * WHY: a review written by someone who works at the clinic is not a patient
 * story, and every card on the site reads as one. Review #82 is by the clinic's
 * own nutritionist. The sheet has no "staff" column, so the reviewer's name is
 * held against every name on the team pages (data/staff.ts, data/team.ts,
 * data/doctors.ts).
 *
 * Compared on letters alone, with the title and any qualification dropped:
 * "Ms. Shobhitha N D", "shobhitha n d" and "Shobhitha N.D." are one person.
 * Only a whole name matches. A patient called "Mahesh S" is not Dr. Mahesh MS.
 */
const personKey = (name: string) =>
  name
    .toLowerCase()
    .replace(/\(.*?\)|,.*$/g, " ") // "(PT)", ", MD"
    .replace(/^\s*(dr|mr|mrs|ms|miss|prof)\b/, "")
    .replace(/[^a-z]/g, "");

const STAFF_KEYS = new Set(
  [...staffProfiles, ...teamGroups.flatMap((g) => g.members), ...doctors].map((p) => personKey(p.name)).filter(Boolean),
);

export const isStaff = (r: MasterReview) => !!r.name && STAFF_KEYS.has(personKey(r.name));

// Column BL ("Suitable for website") is the client's veto. Every row with
// text is "Yes" or "No" today. Only an exact "Yes" shows: an empty cell, a
// typo or a new value such as "Maybe" must not publish a review by default.
function pool(opts: ReviewOpts) {
  const min = opts.minRating ?? 4;
  return all.filter(
    (r) => r.suitableForWebsite === "Yes" && !isStaff(r) && r.rating >= min && (!opts.adSafe || isAdSafe(r)),
  );
}

/**
 * One review for each reviewer on a list: the first, which is the strongest.
 * WHY: a few patients reviewed two branches or two visits in nearly the same
 * words, and the two cards sat side by side on the shoulder rail.
 */
function onePerReviewer(list: MasterReview[]): MasterReview[] {
  const seen = new Set<string>();
  return list.filter((r) => {
    const key = r.name?.trim().toLowerCase();
    if (!key) return true; // No name to compare. The pages skip these rows.
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/**
 * A generic review is general praise (clinic, staff, doctors) and is safe to
 * show on any condition page. A review that matches one of the patterns below
 * is about one condition or one service, so it is not generic.
 * All three are deliberately broad: "come back" is dropped too, which is the
 * safe direction. A dropped review costs nothing, there are enough.
 */
const NOT_GENERIC: RegExp[] = [
  // Any body part or condition word.
  /knee|shoulder|back|spin|neck|hip|elbow|wrist|hand|ankle|foot|feet|heel|leg|arm|head|migraine|disc|slip|sciatic|nerve|joint|arthrit|osteo|muscle|ligament|meniscus|acl|fracture|cervical|lumbar|tailbone|coccyx|tennis|frozen|sprain|sport|face|facial|jaw|tmj|chronic/i,
  // WHY: the list above let a weight-loss review ("reduce 8 kg") fill the
  // headache page. These come from reading every review the fill could return
  // on 2026-10-02: the clinic's diet service, a named treatment that only
  // some conditions get, conditions the list above did not name, and the
  // misspellings of the ones it did ("scactia", "anchel", "Menicsus").
  /weight|\bkgs?\b|\dkgs?\b|diet|thyroid|obes|diabet|hba1c|\bPRP\b|platelet|prolo|tendon|meni[sc]|myofascial|chondromalacia|patella|parkinson|neuralgia|trig[ei]minal|quadricep|athlet|runner|scactia|anchel/i,
  // WHY: the two patterns above read English. A review in Kannada or Hindi
  // passed them unread, and three of the four in the fill are about a knee or
  // a hip. Any Indic script (Devanagari to Malayalam) keeps a review out.
  /[\u0900-\u0D7F]/,
];

const NO_CONDITION = new Set(["Not Mentioned"]);

export const isGeneric = (r: MasterReview) =>
  (!r.primaryCondition || NO_CONDITION.has(r.primaryCondition)) &&
  (!r.bodyPart || NO_CONDITION.has(r.bodyPart)) &&
  !NOT_GENERIC.some((re) => re.test(r.text));

export function genericReviews(opts: ReviewOpts = {}): MasterReview[] {
  return pool(opts).filter(isGeneric).sort(compare);
}

/**
 * WHY: column O is sometimes wrong (a "leg pain" review filed under Shoulder
 * Pain). Column O stays the primary filter, but a review is dropped from a slug
 * when its text names another slug's body part and none of this slug's own.
 * The same test then runs on the first sentence alone: a card shows the start
 * of a review, so one that opens with "for my leg pain" reads as a leg story
 * on the shoulder page, whatever it says further down.
 * A review naming no body part at all keeps its column O slug. chronic-pain has
 * no guard: any body part fits a chronic-pain page.
 */
const SLUG_KEYWORDS: Partial<Record<ConditionSlug, RegExp>> = {
  // buttock / piriformis / waist: sciatica-type stories that never say "back".
  "back-and-spine-pain":
    /\bback\b|\bspin(e|al)\b|\bdisc\b|\bslip(ped)? disc\b|sciatic|lumbar|tailbone|coccyx|buttock|piriformis|\bwaist\b/i,
  "neck-pain": /\bneck\b|cervical/i,
  "shoulder-pain": /shoulder|rotator cuff|\barms?\b/i,
  "knee-pain": /\bknees?\b|meniscus|\bACL\b|ligament/i,
  "elbow-pain": /elbow/i,
  "hand-and-wrist-pain": /wrist|\bhands?\b|finger|thumb|carpal/i,
  "hip-pain": /\bhips?\b/i,
  "foot-and-ankle-pain": /\bfoot\b|\bfeet\b|ankle|\bheels?\b|plantar/i,
  headaches: /headache|migraine/i,
};
// "leg" fits knee/hip/foot/back pages, so it only counts as a mismatch elsewhere.
const LEG = /\blegs?\b/i;
const LEG_MISMATCH = new Set<string>(["shoulder-pain", "neck-pain", "elbow-pain", "hand-and-wrist-pain", "headaches"]);

function namesOnlyAnother(slug: string, text: string): boolean {
  const own = SLUG_KEYWORDS[slug as ConditionSlug];
  if (!own || own.test(text)) return false; // chronic-pain / unknown: no guard
  if (LEG_MISMATCH.has(slug) && LEG.test(text)) return true;
  return Object.entries(SLUG_KEYWORDS).some(([k, re]) => k !== slug && re!.test(text));
}

/**
 * Up to the first full stop, question mark, exclamation mark or line break.
 * The dot of "Dr. Roshan" does not end a sentence. Cut too long is the safe
 * direction: the rule then sees this slug's own word and keeps the review.
 */
const firstSentence = (text: string) =>
  text.replace(/\b(dr|mr|mrs|ms)\.\s/gi, "$1 ").split(/[.!?]\s|\n/)[0];

function textMismatch(slug: string, text: string): boolean {
  return namesOnlyAnother(slug, text) || namesOnlyAnother(slug, firstSentence(text));
}

/**
 * Reviews kept off one page by hand: review id -> slug -> why. Only for a
 * review that is on the wrong page and that no rule above can catch. Each was
 * read in full. A row here is not a client veto: for that, the client marks
 * the review "No" in column BL of the sheet.
 */
export const EXCLUDED_BY_PAGE: Record<number, Partial<Record<ConditionSlug, string>>> = {
  598: { "foot-and-ankle-pain": 'A pulling leg pain "from the waist to her heel": a sciatica story. "heel" matches the foot words.' },
  280: { "hip-pain": 'Spinal stenosis treated with an epidural: a spine story. Its first sentence says "back and hip".' },
  401: { "elbow-pain": "Opens with cervical facet syndrome. The tennis elbow is an aside in the same sentence." },
  396: { "chronic-pain": "Chondromalacia treated with knee injections: a knee story. chronic-pain has no keyword guard." },
  325: { "chronic-pain": 'The patient says "acute pain", the opposite of this page.' },
};

export function reviewsFor(slug: string, opts: ReviewOpts = {}): MasterReview[] {
  const out = pool(opts)
    .filter(
      (r) => slugOf(r) === slug && !textMismatch(slug, r.text) && !EXCLUDED_BY_PAGE[r.id]?.[slug as ConditionSlug],
    )
    .sort(compare);
  const own = onePerReviewer(out);
  // Condition-specific reviews always come first; generic ones only top up.
  // The top-up is cut after the duplicates go, so it still reaches `fill`.
  const list =
    opts.fill && own.length < opts.fill
      ? onePerReviewer([...own, ...genericReviews(opts)]).slice(0, opts.fill)
      : own;
  return opts.limit ? list.slice(0, opts.limit) : list;
}

/** Strongest reviews across conditions, taken round-robin so no one condition dominates. */
export function generalReviews(opts: ReviewOpts = {}): MasterReview[] {
  const queues = CONDITION_SLUGS.map((s) => reviewsFor(s, { ...opts, fill: undefined, limit: undefined }));
  const out: MasterReview[] = [];
  for (let i = 0; queues.some((q) => i < q.length); i++) {
    // Strongest first within each round, so the opening items are the best overall.
    out.push(...queues.map((q) => q[i]).filter(Boolean).sort(compare));
  }
  const list = onePerReviewer(out);
  return opts.limit ? list.slice(0, opts.limit) : list;
}

/** Slug a review is filed under, for tests and debugging. */
export const conditionSlugOf = slugOf;
export { textMismatch };
