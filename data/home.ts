// The home page's content: the Sanity "Home page" document laid over the copy
// in data/local/home.ts (see lib/cms.ts).

import { withCms } from "@/lib/cms";
import { localHome } from "@/data/local/home";
// Written by scripts/sanity-pull.mjs at build time; `{}` when not connected.
import cmsHome from "@/data/cms/home.json";

export type ConditionCard = { name: string; href: string; dot: { x: number; y: number }; ring?: boolean };
export type TreatmentCard = { title: string; body: string; icon: string; img: string };
export type Step = { num: string; title: string; body: string; icon: string };
export type TrustCard = { img: string; title: string; desc: string };

export const home = withCms(localHome, cmsHome);

// The body-map marker belongs to the condition, not to the card's position,
// so a card keeps its marker when editors reorder the grid.
const markerByHref = new Map(localHome.conditions.cards.map((c) => [c.href, c]));
export const conditionCards: ConditionCard[] = home.conditions.cards.map((c) => {
  const m = markerByHref.get(c.href);
  if (m) return { ...c, dot: m.dot, ring: "ring" in m ? m.ring : undefined };
  // A condition added in the CMS: mark the middle of the figure.
  return { ...c, dot: c.dot ?? { x: 12, y: 10 } };
});

// Same for the treatment icons, matched by title; a renamed or new card takes
// the icon of the card that was in its place.
const iconByTitle = new Map(localHome.treatments.cards.map((t) => [t.title, t.icon]));
const localTreatments = localHome.treatments.cards;
export const treatmentCards: TreatmentCard[] = home.treatments.cards.map((t, i) => ({
  ...t,
  icon: iconByTitle.get(t.title) ?? localTreatments[i % localTreatments.length].icon,
}));

export const steps: Step[] = home.how.steps.map((s, i) => ({
  ...s,
  num: String(i + 1).padStart(2, "0"),
  icon: localHome.how.steps[i % localHome.how.steps.length].icon,
}));

export const trustCards: TrustCard[] = home.trust.cards;
export const aboutBullets: string[] = home.about.bullets;
