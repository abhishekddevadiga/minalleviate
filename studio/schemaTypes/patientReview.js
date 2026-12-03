// The clinic's Google reviews (932 of them, from data/reviews/master.json),
// with the classification that decides where each one may appear. The website
// only shows a review marked "Show on website", rated well enough, and, on an
// ad page, without a word Google Ads refuses.
const STRENGTHS = [
  "A — Excellent Treatment Testimonial",
  "B — Strong Treatment Review",
  "C — Useful General Review",
  "D — General Experience",
  "E — Negative / Complaint",
  "F — Not Useful for Treatment Page",
];

export const patientReview = {
  name: "patientReview",
  title: "Patient review",
  type: "document",
  orderings: [{ title: "Newest", name: "date", by: [{ field: "date", direction: "desc" }] }],
  fields: [
    { name: "suitableForWebsite", title: "Show on website", type: "string", options: { list: ["Yes", "No"], layout: "radio" } },
    { name: "name", title: "Reviewer", type: "string" },
    { name: "text", title: "Review", type: "text", rows: 6, description: "As the patient wrote it. Do not tidy the spelling." },
    { name: "rating", title: "Stars", type: "number", validation: (r) => r.min(1).max(5) },
    { name: "date", type: "date" },
    { name: "branch", title: "Clinic", type: "string", options: { list: ["Whitefield", "Indiranagar", "Jayanagar", "Sadashiva Nagar", "Dasarahalli"] } },
    { name: "strength", title: "Strength", type: "string", options: { list: STRENGTHS }, description: "The best ones (A, B) are shown first." },
    { name: "primaryCondition", title: "Main condition", type: "string" },
    { name: "secondaryCondition", title: "Other condition", type: "string" },
    { name: "bodyPart", title: "Body part", type: "string" },
    { name: "prp", title: "Mentions PRP", type: "boolean" },
    { name: "regenerative", title: "Mentions regenerative treatment", type: "boolean" },
    { name: "id", type: "number", readOnly: true, hidden: true },
  ],
  preview: { select: { title: "name", subtitle: "text", show: "suitableForWebsite" }, prepare: ({ title, subtitle, show }) => ({ title: `${show === "No" ? "(hidden) " : ""}${title ?? "Anonymous"}`, subtitle }) },
};
