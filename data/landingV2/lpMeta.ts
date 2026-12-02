import { AD_FLAGGED } from "./adSafe";
import { lpConditionRecords } from "./index";

/**
 * The <meta description> of /lp/{slug}/ and of /lp-shoulder-v2/: the hero
 * subhead of the page's own record, so it is the text the page shows, with the
 * record's ad-safe rewrites already in it. It was a second hand-written table
 * of the same rewrites once, and the two had drifted apart on the foot page.
 * Throws if a flagged word is left, so a reworded subhead cannot slip past.
 */
export function lpDescription(slug: string): string {
  const text = lpConditionRecords[slug].hero.sub;
  if (AD_FLAGGED.test(text)) throw new Error(`LP description for "${slug}" has a flagged word: ${text}`);
  return text;
}

/**
 * The <title> of an LP route. The hero h1 on the sitewide condition page is the
 * SEO heading "Best … Treatment & Doctors in Bangalore". An ad page cannot say
 * "Best", so the title drops that one word. Throws if a flagged word is left.
 */
export function lpTitle(h1: string): string {
  const text = `${h1.replace(/^Best\s+/, "")} | Alleviate Pain Clinic`;
  if (AD_FLAGGED.test(text)) throw new Error(`LP title has a flagged word: ${text}`);
  return text;
}
