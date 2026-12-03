/**
 * The /fellowship page.
 *
 * On WordPress this URL was a near-empty landing tile: a hero and two cards
 * linking out to /alleviate-pain-medicine-fellowship-programme-2023-24/, where
 * the actual programme lived. That second URL 301s onto this one in the rebuild
 * (docs/url-map-final.csv), so its content had nowhere to land and was simply
 * lost. Everything below the hero is that page, brought back here.
 *
 * Fees and rotation weeks are quoted from the source as-is. They are the kind of
 * thing that goes stale without anyone editing the code, so they are data, not
 * markup — one table to hand the client when the intake changes.
 */

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/fellowship.json";
export const fellowshipHero = fromCms(cms, "fellowshipHero", {
  eyebrow: "Advancing Excellence in Pain Management",
  title: "Pain Alleviation Fellowship",
  lead:
    "As a leading global academic community for innovative education in pain management, regenerative medicine and spine care, Alleviate not only organizes courses and forums suited for different participants, but also supports many of our applicants for observational and hands on fellowship.",
  img: "/wp-content/uploads/2024/02/2023-12-26-1.png",
});

export const benefits = fromCms(cms, "benefits", [
  "Additional experience in techniques for fully trained specialists interested in pain management",
  "Exposure to the professional network of Alleviate Pain Management Centers",
  "Additional clinical experience and hands on experience for fellows",
  "Obtain a fellowship certification in pain medicine upon completion of fellowship program",
]);

/** `fees: null` marks the flexible option, which is quoted on enquiry. */
export const fellowshipTypes: { duration: string; inr: string; usd?: string | null }[] = fromCms(cms, "fellowshipTypes", [
  { duration: "2 weeks fellowship", inr: "INR 30,000*", usd: "USD 500*" },
  { duration: "1 month fellowship", inr: "INR 50,000*", usd: "USD 750*" },
  { duration: "3 months fellowship", inr: "INR 100,000*", usd: "USD 1500*" },
  { duration: "6 months fellowship", inr: "INR 200,000*", usd: "USD 3500*" },
  { duration: "1 year fellowship", inr: "INR 300,000*", usd: "USD 4500*" },
  { duration: "Flexible fellowship", inr: "Please contact us for details", usd: null },
]);

export const feesFootnote = fromCms(cms, "feesFootnote", "*Excluding 18% GST Tax");

export const criteria = fromCms(cms, "criteria", [
  "Proof of being a Medical Doctor and an anaesthetist or orthopaedic or physical medicine rehabilitation specialist, etc",
  "A CV including proof of training and proof of interest in pain management",
  "Two current reference letters.",
  "Have some previous experience on pain management.",
  "A list of publications and/or lectures written or delivered by the applicant (preferably at least one to two published in pain management / orthopaedics / physical medicine rehabilitation related articles in a peer review journal).",
  "Copy of valid practicing license.",
  "Proposed research plan (max. 500 words) - mandatory for applicants who apply for 3 months or above. Successful applicants are required to submit a research project after the fellowship.",
]);

export const duringFellowship =
  fromCms(cms, "duringFellowship", "The fellow must agree and follow Alleviate Fellowship Pain Management Standardized Program. The fellow is expected to follow the daily routine of the clinic and should be available for emergencies at night and on weekends. Temporary leave of absence needs approval from the head of the clinic. If, for some reasons, the fellow wishes to change the placement or leave prior to completion of the allotted period, permission must be sought from the head of the clinic.");

export const curriculum = fromCms(cms, "curriculum", [
  "Anatomy",
  "Introduction to pain medicine",
  "Assessment of pain",
  "History taking and examination",
  "Pharmacotherapy",
  "Fluoroscopy - demonstration on mannequin and practice",
  "Ultrasound - basics, knobology, scanning techniques, sonoanatomy, sonopathology, demonstration of techniques and practice",
  "Head and neck - anatomy, pain pathologies, interventions: theory, procedure and mannequin practice",
  "Spine - cervical, thoracic, lumbar, sacral: anatomy, pain pathologies, interventions, procedure and mannequin practice",
  "Musculoskeletal (shoulder, knee, hip, ankle joints) - anatomy, pain pathologies, interventions, procedure and mannequin practice",
  "Psychotherapy",
  "Physiotherapy and rehabilitation",
  "Palliative care and end of life care",
  "Sports injuries",
  "Clinical Nutrition",
  "Clinical Psychology",
]);

export const clinicalRotation: { dept: string; year: string; sixMonth: string; threeMonth: string }[] = fromCms(cms, "clinicalRotation", [
  { dept: "Pain Clinic and Interventions", year: "46 weeks", sixMonth: "22 weeks", threeMonth: "10 weeks" },
  { dept: "Psychiatry & Psychology", year: "2 weeks", sixMonth: "1 week", threeMonth: "1 week" },
  { dept: "Radiology", year: "1 week", sixMonth: "1 week", threeMonth: "3 days" },
  { dept: "Physiotherapy & Rehabilitation", year: "2 weeks", sixMonth: "1 week", threeMonth: "1 week" },
  { dept: "Diet and Nutrition", year: "1 week", sixMonth: "1 week", threeMonth: "3 days" },
]);

export const rotationNotes = fromCms(cms, "rotationNotes", [
  "Fellows will be posted in all our centres - Dasarahalli, Sadashiva Nagar and Indiranagar.",
  "Fellows will have to actively participate in all camps conducted by Alleviate, co-ordinating with the PR team to plan a camp. They should take charge and, with help of faculty, be able to take a thorough history, clinical examination and diagnostic ultrasound, and prescribe medicines whenever necessary.",
]);

export const educationalActivities = fromCms(cms, "educationalActivities", [
  {
    heading: "Lectures",
    body:
      "The fellows have ample time allotted to didactic sessions of Pain Medicine lectures, which include alternate days of one-hour teaching sessions from 10:00 to 11:00 AM in a room equipped with audio and video. Active trainee participation is expected.",
  },
  {
    heading: "Journal club",
    body:
      "Every 2 weeks (Wednesdays, 3pm to 4pm). Journal club helps to interpret medical literature. A review of a mix of influential papers and newer literature offers a comprehensive background of evidence-based clinical practice and knowledge of pain mechanisms.",
  },
  {
    heading: "Interesting case presentation by fellow",
    body: "Every 2 weeks (Thursdays, 3pm to 4pm).",
  },
  {
    heading: "Monthly multidisciplinary case discussions",
    body: "Saturdays, 4pm to 5pm.",
  },
  {
    heading: "Teaching and research opportunities",
    body:
      "A primary goal of the Alleviate fellowship is to develop effective teaching skills. Partnering with a faculty member, all fellows teach one or two sessions of a monthly pain medicine lecture series (Tuesdays, 3pm to 4pm), and attending partners give feedback on presentation and teaching skills. Fellows present at least 1 paper (1-year fellow) and 1 poster (6-month fellow) at a national or international conference.",
  },
]);

export const postFellowship = fromCms(cms, "postFellowship", [
  "Fellowship Feedback Form",
  "Fellowship Logbook",
  "Fellowship Report (about 500 words with 4-5 photos)",
  "Research Report (publication)",
  "After completion of the fellowship, the candidate is assessed on their performance in the exit exam (theory and practical examination).",
  "Each fellow receives the fellowship certificate from Alleviate Pain Management Centre upon completion.",
]);

/**
 * Faculty, by roster slug. Dr. Wiquar Ahmed has no entry in data/doctors.ts -
 * his profile lives in the generated data/staff.ts - so the page resolves a
 * person through both (see personBySlug in data/team.ts).
 */
export const facultySlugs = fromCms(cms, "facultySlugs", [
  "dr-swagatesh-bastia",
  "dr-santoshi-kurada",
  "dr-faraz-ahmed-syed",
  "dr-wiquar-ahmed",
  "dr-roshan-adappa",
  "dr-shubha-v-hegde",
]);

export const applicationSteps = fromCms(cms, "applicationSteps", [
  "Fill in the application form and submit all the required supplementary documents to Alleviate headquarters by email.",
  "The Alleviate fellowship rating committee council will evaluate all applications.",
  "Alleviate will coordinate fellowship placement for the successful fellows according to their preferred dates.",
  "After the fellowship dates are confirmed, Alleviate will issue the final confirmation and agreement to fellows.",
  "Upon completion, fellows send in their fellowship reports in order to receive the Alleviate Fellowship in Pain Medicine.",
]);

export const applicationEmail = fromCms(cms, "applicationEmail", "fellowship@alleviatepain.in");
export const applicationForm = fromCms(cms, "applicationForm", "/wp-content/uploads/2024/05/Alleviate-fellowship-application-.pdf");

/** The second tile on the live hero - the hands-on course, which has its own page. */
export const courseTile = fromCms(cms, "courseTile", {
  eyebrow: "2 Day Course on",
  title: "Musculoskeletal ultrasound of the extremities",
  href: "/courses/",
  img: "/wp-content/uploads/2024/02/2023-12-26-1-1.png",
});

/** Fellowship write-ups already migrated into the blog. */
export const relatedPosts = fromCms(cms, "relatedPosts", [
  "mastering-pain-management-the-fellowship-program-at-alleviate-pain-clinic",
  "students-testimonial-the-fellowship-in-pain-management-in-bangalore-at-alleviate",
]);
