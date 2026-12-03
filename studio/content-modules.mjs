// The website's content modules that Sanity edits: data/<module>.ts, one
// document each, holding the values listed in `exports`. A module with a
// `collection` instead holds a set of pages keyed by slug (an object export),
// and gets one document per page.
//
// Read by studio/scripts/gen-content-schema.mjs (the schema), build-import.mjs
// (the first import) and scripts/sanity-pull.mjs (the build).

export const contentModules = {
  "aboutPage": {
    "title": "About us page",
    "exports": [
      "ABOUT_HERO",
      "aboutHero",
      "managementSection",
      "teamSection",
      "awardsSection",
      "testimonialsSection",
      "locateSection"
    ]
  },
  "contactPage": {
    "title": "Contact page",
    "exports": [
      "contactStats",
      "associatedLocations",
      "contactFaqs"
    ]
  },
  "awards": {
    "title": "Awards",
    "exports": [
      "awards"
    ]
  },
  "fellowship": {
    "title": "Fellowship page",
    "exports": [
      "fellowshipHero",
      "benefits",
      "fellowshipTypes",
      "feesFootnote",
      "criteria",
      "duringFellowship",
      "curriculum",
      "clinicalRotation",
      "rotationNotes",
      "educationalActivities",
      "postFellowship",
      "facultySlugs",
      "applicationSteps",
      "applicationEmail",
      "applicationForm",
      "courseTile",
      "relatedPosts"
    ]
  },
  "courses": {
    "title": "Courses page",
    "exports": [
      "coursesHero",
      "overview",
      "objectives",
      "topics",
      "courseDate",
      "agenda",
      "facultySlugs",
      "brochure"
    ]
  },
  "managementTeam": {
    "title": "Management team page",
    "exports": [
      "managementHero",
      "foundersHeading",
      "intro",
      "visionMission",
      "whyHeading",
      "whyReasons"
    ]
  },
  "affiliates": {
    "title": "Affiliates page",
    "exports": [
      "affiliatesHero",
      "whoWeAre",
      "whyChooseUs",
      "prpSection",
      "prpBenefits",
      "punjabSection",
      "partnerClinics"
    ]
  },
  "testimonials": {
    "title": "Testimonials page",
    "exports": [
      "patientTestimonials",
      "testimonialVideos"
    ]
  },
  "videoSpotlight": {
    "title": "Video spotlight page",
    "exports": [
      "youtubeChannel",
      "latestVideos"
    ]
  },
  "media": {
    "title": "Media page",
    "exports": [
      "pressVideos"
    ]
  },
  "homePatientVideos": {
    "title": "Home page patient videos",
    "exports": [
      "homePatientVideos"
    ]
  },
  "reviews": {
    "title": "Patient quotes (home page slider)",
    "exports": [
      "reviews"
    ]
  },
  "landingV2/index": {
    "title": "Ad landing pages (/lp/...)",
    "collection": "lpConditionRecords",
    "itemTitle": "Ad landing page",
    "urlPrefix": "/lp/"
  },
  "landingV2/shoulder": {
    "title": "Ad page /lp-shoulder-v2/",
    "exports": [
      "shoulderV2"
    ]
  },
  "landingV2/knee-pain": {
    "title": "Ad page /lp-knee-pain/",
    "exports": [
      "lpKneePainV2"
    ]
  },
  "landingV2/back-and-spine-pain": {
    "title": "Ad page /lp-back-pain/",
    "exports": [
      "lpBackPainV2"
    ]
  },
  "landingV2/shoulder-and-neck-pain": {
    "title": "Ad page /lp-shoulder-and-neck-pain/",
    "exports": [
      "lpShoulderAndNeckPainV2"
    ]
  },
  "landingClassic": {
    "title": "Classic ad pages (/lp-classic/...)",
    "collection": "classicLandingPages",
    "itemTitle": "Classic ad page",
    "urlPrefix": "/lp-classic/"
  }
};

/** "landingV2/knee-pain" -> "landingV2KneePainContent": the Sanity document type. */
export const typeName = (mod) =>
  mod.replace(/[^a-zA-Z0-9]+(.)/g, (_, c) => c.toUpperCase()) + "Content";

/** "landingV2/knee-pain" -> "landingV2-knee-pain.json", under data/cms/content/. */
export const fileName = (mod) => `${mod.replace(/\//g, "-")}.json`;
