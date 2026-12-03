import { blockContent } from "./blockContent.js";
import { figure } from "./figure.js";
import { photo } from "./photo.js";
import { blogPost } from "./blogPost.js";
import { doctor } from "./doctor.js";
import { location } from "./location.js";
import { siteSettings } from "./siteSettings.js";
import { contentModuleTypes } from "./contentModules.generated.js";
import { homePage } from "./homePage.js";
import { conditionPage } from "./conditionPage.js";
import { subConditionPage, treatmentPage, contentPage, staffProfile } from "./articlePages.js";

export const schemaTypes = [blockContent, figure, photo, siteSettings, homePage, conditionPage, subConditionPage, treatmentPage, contentPage, staffProfile, blogPost, doctor, location, ...contentModuleTypes];

/** Documents there is exactly one of, opened straight from the sidebar. Their id is their type. */
export const singletons = [
  { type: "siteSettings", title: "Site settings" },
  { type: "homePage", title: "Home page" },
  ...contentModuleTypes.map((t) => ({ type: t.name, title: t.title })),
];
