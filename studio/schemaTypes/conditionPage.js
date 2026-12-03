import { str, txt, pic, strings, section } from "./fields.js";

const item = (name, fields, title, subtitle, media) => ({
  name,
  type: "object",
  fields,
  preview: { select: { title, ...(subtitle ? { subtitle } : {}), ...(media ? { media } : {}) } },
});
const list = (name, title, member, extra = {}) => ({ name, title, type: "array", of: [member], ...extra });

export const video = item(
  "video",
  [
    str("id", "Video id", { description: "YouTube: the part after watch?v= . Instagram: the post's code." }),
    str("title", "Title"),
    str("platform", "Platform", { options: { list: ["youtube", "instagram"] }, initialValue: "youtube" }),
    str("ig", "Instagram link type", { options: { list: ["reel", "tv", "p"] }, hidden: ({ parent }) => parent?.platform !== "instagram" }),
  ],
  "title",
  "id",
);

const BOLD = "Put **two stars** around words to make them bold.";

// One per condition hub (/knee-pain/, /back-and-spine-pain/, ...). The page
// address is fixed by the website; the import creates one document per hub.
export const conditionPage = {
  name: "conditionPage",
  title: "Condition page",
  type: "document",
  orderings: [{ title: "Name", name: "name", by: [{ field: "breadcrumb", direction: "asc" }] }],
  fields: [
    { name: "slug", type: "slug", readOnly: true, description: "The page address. Set by the website." },
    str("breadcrumb", "Name", { description: "Used in menus and the breadcrumb, e.g. Knee Pain." }),
    str("shortLabel", "Short name", { description: "e.g. Knee. Used in the booking form and some headings." }),
    str("concernDefault", "Concern picked in the booking form"),
    section("hero", "Top banner", [
      str("eyebrow", "Small label"),
      str("h1", "Main heading"),
      txt("subhead", "Intro (also the Google description)", 4),
      { ...strings("points", "Benefit points"), description: BOLD },
      pic("img", "Banner picture (desktop)"),
      pic("imgMobile", "Banner picture (phone)"),
    ]),
    { ...strings("symptoms", "\"Do you have...\" checklist"), options: { collapsible: true } },
    section("anatomy", "Anatomy", [
      str("eyebrow", "Small label"),
      str("h2", "Heading"),
      { name: "paragraphs", title: "Paragraphs", type: "array", of: [{ type: "text", rows: 4 }] },
      { ...strings("bullets", "Bullet points (shown instead of the paragraphs)") },
      pic("img", "Picture"),
    ]),
    section("conditions", "Conditions we treat", [
      str("limeLead", "Heading, highlighted part"),
      str("restHeading", "Heading, rest", { description: "Starts with a space, e.g. \" for All Knee Pain Conditions\"." }),
      txt("intro", "Intro"),
      list("items", "Conditions", item("conditionItem", [str("name", "Name"), txt("desc", "Text", 2), pic("img", "Picture")], "name", "desc", "img.image")),
    ]),
    section("warnings", "When to see a doctor", [
      str("h2", "Heading"),
      list("items", "Warning signs", item("warning", [txt("text", "Text", 2), { name: "urgent", title: "Emergency (shown in red)", type: "boolean" }], "text")),
    ]),
    section("diagnosis", "How we diagnose", [
      str("h2", "Heading"),
      list("steps", "Steps", item("diagnosisStep", [str("num", "Number"), str("title", "Title"), txt("text", "Text")], "title", "num")),
    ]),
    section("approach", "Treatment tabs", [
      str("h2", "Heading"),
      list(
        "treatments",
        "Treatments",
        item("treatmentTab", [str("label", "Tab label"), str("title", "Title"), txt("text", "Text", 4), pic("img", "Picture")], "label", "title", "img.image"),
      ),
    ]),
    section("diffs", "What makes us different", [
      txt("intro", "Intro"),
      list("items", "Points", item("diff", [str("title", "Title"), txt("text", "Text", 2)], "title", "text")),
    ]),
    section("cta", "Call to action", [str("h2", "Heading"), txt("subhead", "Text", 2)]),
    list("faqs", "FAQs", item("faq", [str("q", "Question"), txt("a", "Answer", 4)], "q")),
    section("socialProof", "Rating and reviews", [
      str("patientsTreated", "Patients treated", { description: "e.g. 8,000+. Leave empty to hide." }),
      str("rating", "Google rating", { description: "e.g. 4.8" }),
      str("reviewCount", "Number of reviews", { description: "e.g. 1000+" }),
      list(
        "testimonials",
        "Testimonials",
        item(
          "testimonial",
          [
            str("name", "Patient name"),
            txt("quote", "Quote", 3),
            str("source", "Source", { options: { list: ["google", "youtube", "instagram"] } }),
            str("url", "Video link"),
          ],
          "name",
          "source",
        ),
      ),
    ]),
    list("videoTestimonials", "Patient videos", video),
    list("doctorVideos", "Doctor videos", video),
    section("consultOffer", "First consultation offer (leave empty for the standard one)", [
      str("eyebrow", "Small label"),
      str("title", "Heading"),
      txt("body", "Text", 3),
      strings("points", "Points"),
    ]),
    list(
      "treatmentSteps",
      "Treatment steps (leave empty for the standard three)",
      item("treatmentStep", [str("n", "Number"), str("title", "Title"), txt("body", "Text", 2)], "title", "n"),
    ),
  ],
  preview: { select: { title: "breadcrumb", subtitle: "slug.current", media: "hero.img.image" } },
};
