import { str, txt, headline, pic, strings, section } from "./fields.js";

const card = (name, fields, title = "title", subtitle) => ({
  name,
  type: "object",
  fields,
  preview: { select: { title, ...(subtitle ? { subtitle } : {}), media: "img.image" } },
});

// One document: the home page, section by section, top to bottom.
export const homePage = {
  name: "homePage",
  title: "Home page",
  type: "document",
  fields: [
    section("hero", "Top banner", [
      str("badge", "Small label above the heading"),
      headline(),
      txt("intro", "Text under the heading", 3, { description: "**two stars** for bold." }),
      str("ratingScore", "Rating", { description: "e.g. 4.8/5" }),
      str("ratingText", "Rating text"),
      str("primaryCta", "Main button"),
      str("secondaryCta", "Second button"),
      {
        name: "stats",
        title: "Numbers",
        type: "array",
        of: [card("stat", [str("num", "Number"), str("label", "Label")], "num", "label")],
      },
      headline("trustLine", "Text among the patient photos"),
      { name: "patientPhotos", title: "Patient photos (up to 8)", type: "array", of: [{ type: "photo" }] },
    ]),
    section("featuredIn", "As featured in", [str("label", "Label"), str("award", "Award name shown as text")]),
    section("conditions", "Conditions we treat", [
      str("eyebrow", "Small label"),
      str("title", "Heading"),
      txt("intro", "Intro"),
      {
        name: "cards",
        title: "Condition cards",
        type: "array",
        of: [card("conditionCard", [str("name", "Name"), str("href", "Link")], "name", "href")],
      },
    ]),
    section("cureBand", "Blue band", [str("eyebrow", "Small label"), headline(), str("cta", "Button")]),
    section("treatments", "Treatments", [
      str("eyebrow", "Small label"),
      str("title", "Heading"),
      txt("intro", "Intro"),
      {
        name: "cards",
        title: "Treatment cards",
        type: "array",
        of: [card("treatmentCard", [str("title", "Title"), txt("body", "Text"), pic("img", "Picture")])],
      },
    ]),
    section("how", "How it works", [
      str("eyebrow", "Small label"),
      str("title", "Heading"),
      txt("intro", "Intro"),
      {
        name: "steps",
        title: "Steps",
        type: "array",
        description: "Numbered 01, 02, ... in this order.",
        of: [card("step", [str("title", "Title"), txt("body", "Text")])],
      },
    ]),
    section("trust", "Why patients trust us", [
      str("eyebrow", "Small label"),
      headline(),
      txt("intro", "Intro"),
      {
        name: "cards",
        title: "Cards",
        type: "array",
        of: [card("trustCard", [pic("img", "Picture"), str("title", "Title"), txt("desc", "Text", 2)])],
      },
    ]),
    section("about", "About the clinic", [
      pic("img", "Picture"),
      str("imgAlt", "Picture description (for Google and screen readers)"),
      str("eyebrow", "Small label"),
      headline(),
      txt("body", "Text", 5),
      strings("bullets", "Tick points"),
    ]),
    section("team", "Our doctors", [headline(), txt("intro", "Intro"), str("cta", "Button")]),
    section("testimonials", "Patient reviews", [str("title", "Heading"), txt("intro", "Intro", 2)]),
    section("locations", "Clinics", [str("eyebrow", "Small label"), str("title", "Heading"), txt("intro", "Intro", 2)]),
    section("contact", "Closing call to action", [str("title", "Heading"), txt("intro", "Intro", 2)]),
  ],
  preview: { prepare: () => ({ title: "Home page" }) },
};
