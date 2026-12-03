/**
 * The /courses page — the two-day hands-on musculoskeletal ultrasound course.
 *
 * The scrape kept the prose, the objectives and the topic list, and dropped the
 * three things a prospective attendee actually books on: the faculty's faces,
 * the hour-by-hour agenda for both days, and the downloadable brochure. The
 * agenda lived in two Elementor tab tables, which a text pass cannot see.
 */

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/courses.json";
export const coursesHero = fromCms(cms, "coursesHero", {
  eyebrow: "Alleviate's 2 Day Hands-on Course",
  title: "Exclusive (1:1 Attendee:Faculty) on Musculoskeletal Ultrasound: Upper and Lower Extremities",
  img: "/wp-content/uploads/2024/05/Our-team2.png",
});

export const overview = fromCms(cms, "overview", {
  heading: "Exclusive Hands-On Introduction to Musculoskeletal Ultrasound",
  paragraphs: [
    "Upper and Lower Extremities Training Course provides participants a comprehensive introduction to musculoskeletal ultrasound.",
    "This course is taught by musculoskeletal ultrasound experts that incorporates two (2) days [dates of your choice], featuring a 1:1 faculty to participant hands-on scan ratio with live models and patients; enabling maximal learning and uptake of important diagnostic and injection skills.",
    "This exclusive course will teach you the very basics of Musculoskeletal Ultrasound. You will learn how ultrasound works, how to apply it in your daily and clinical practice, tips and tricks and the particular advantages and disadvantages of this modality.",
    "The key to learning Musculoskeletal Ultrasound will be a strong anatomical knowledge which will be achieved through live lectures by faculty with anatomical models and power point presentations. You will further learn how to scan anatomical structures of the upper/ lower extremity according to standardized protocols and the different techniques or approach for the interventions including regenerative medicine.",
    "These courses are specifically designed for physicians, sonographers and other medical professionals who need musculoskeletal ultrasound training. For the best ultrasound education experience, completion of the online course prior to hands on scanning is recommended.",
  ],
});

export const objectives = fromCms(cms, "objectives", [
  "Increase the participant's knowledge and competence to better perform ultrasound examinations.",
  "Demonstrate appropriate scan techniques and protocols for performing ultrasound examinations.",
  "Improve scanning skills and increase diagnostic confidence.",
  "Perform examinations under supervised conditions.",
  "Hands-on intervention for selected cases.",
]);

export const topics = fromCms(cms, "topics", [
  "Musculoskeletal Ultrasound Imaging Fundamentals and Tissue Characterization",
  "Ultrasound Evaluation of the Shoulder",
  "Ultrasound Evaluation of Shoulder Pathology",
  "Ultrasound Evaluation of the Normal Elbow",
  "Ultrasound Evaluation of Elbow Pathology",
  "Ultrasound Evaluation of the Hand and Wrist (2 Parts)",
  "Ultrasound Evaluation of the Knee",
  "Ultrasound Evaluation of Knee Pathology",
  "Ultrasound Evaluation of the Foot & Ankle",
  "Ultrasound Evaluation of the Hip",
  "Ultrasound Evaluation of Peripheral nerves",
  "Ultrasound-Guided Injection Techniques in Musculoskeletal Medicine Injection Techniques",
]);

export const courseDate = fromCms(cms, "courseDate", "Two (2) days [dates of your choice] depending upon the availability.");

/**
 * The agenda, as the source's two day-tabs. A `break` row is the lunch divider,
 * which carries no time or region.
 */
export type AgendaRow =
  | { kind: "session"; time: string; session: string; detail: string; region: string; handsOn: boolean }
  | { kind: "break"; label: string };

export const agenda: { day: string; rows: AgendaRow[] }[] = fromCms(cms, "agenda", [
  {
    day: "Day 1",
    rows: [
      { kind: "session", time: "9 am", session: "Session 1", detail: "Live demonstration & lecture - Anatomy", region: "Shoulder", handsOn: true },
      { kind: "session", time: "12 pm", session: "Session 2", detail: "Live demonstration & lecture - Anatomy", region: "Elbow", handsOn: true },
      { kind: "break", label: "Lunch break" },
      { kind: "session", time: "3 pm", session: "Session 3", detail: "Live demonstration & lecture - Anatomy", region: "Hand / Wrist", handsOn: true },
      { kind: "session", time: "5 pm", session: "Session 4", detail: "Live demonstration & lecture - Anatomy", region: "Shoulder / Elbow / Wrist", handsOn: false },
    ],
  },
  {
    day: "Day 2",
    rows: [
      { kind: "session", time: "9 am", session: "Session 5", detail: "Live demonstration & lecture - Anatomy", region: "Knee", handsOn: true },
      { kind: "session", time: "12 pm", session: "Session 6", detail: "Live demonstration & lecture - Anatomy", region: "Hip", handsOn: true },
      { kind: "break", label: "Lunch break" },
      { kind: "session", time: "3 pm", session: "Session 7", detail: "Live demonstration & lecture - Anatomy", region: "Foot and ankle", handsOn: true },
      { kind: "session", time: "5 pm", session: "Session 8", detail: "Interventional techniques", region: "Knee / Hip / Foot / Ankle", handsOn: false },
    ],
  },
]);

/** Same six consultants the fellowship lists, in the course page's own order. */
export const facultySlugs = fromCms(cms, "facultySlugs", [
  "dr-swagatesh-bastia",
  "dr-santoshi-kurada",
  "dr-faraz-ahmed-syed",
  "dr-wiquar-ahmed",
  "dr-roshan-adappa",
  "dr-shubha-v-hegde",
]);

export const brochure = fromCms(cms, "brochure", "/wp-content/uploads/2024/05/Exclusive-course-Musculoskeletal-Ultrasound-2.pdf");
