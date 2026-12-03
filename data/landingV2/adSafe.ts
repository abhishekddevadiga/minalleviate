/**
 * The words a paid landing page must not show. THE list: the only one.
 *
 * The /lp* pages are Google Ads destinations. Ads disapproves a page for a
 * cure, guarantee or "best" claim, for a quoted success percentage, and for
 * the treatments its healthcare policy calls unproven: PRP, stem cell and
 * cell therapy, prolotherapy, anything "regenerative". The words are the ones
 * in docs/redesign/rollout-plan.md, "Flagged words".
 *
 * Three guards read it, so they cannot drift apart:
 *   - `adSafe` below, over the copy of every landing record;
 *   - the clip filter in ./build.ts and ./shoulder.ts, over the video titles;
 *   - `isAdSafe` in data/reviews/index.ts, over the patient reviews.
 * There were two lists once. "Miracle" then took a review off the page while a
 * video titled "Triple Procedure Miracle" stayed on it.
 *
 * Each entry is a regular expression source, matched as a whole word, with the
 * forms of the word: "curing" and "curable" are the claim "cure" makes.
 *
 * No imports, on purpose: the tests read the same pattern, so the build-time
 * guard below and the rendered-page check cannot drift apart either.
 */
const FLAGGED_WORDS = [
  "cur(?:e[sd]?|ing|able|ative)",
  "guarant\\w*",
  "permanent(?:ly)?",
  // "best" as a claim. "best suited to you" is advice, not a claim.
  "best(?![\\s-]+suited)",
  "PRPs?",
  // Any use: "platelet-rich plasma", "platelet therapy".
  "platelet\\w*",
  "stem[\\s-]?cells?",
  "cell[\\s-]therap(?:y|ies)",
  "regenerat\\w*",
  "prolo[\\s-]?therap(?:y|ies)",
  "mirac\\w*",
];

/** A success percentage, in figures or in words: "90%", "100 percent", "per cent". */
const PERCENTAGE = "\\d\\s*%|\\bper\\s?cent\\b";

export const AD_FLAGGED = new RegExp(`\\b(?:${FLAGGED_WORDS.join("|")})\\b|${PERCENTAGE}`, "i");

/**
 * Flagged in a patient review only, on top of AD_FLAGGED.
 *
 * Botox / botulinum: a prescription drug by name. The reviewer of the rollout
 * believes Google Ads restricts those; nobody has confirmed it with the ad
 * account, so a review is the only place it is refused. The clinic's own copy
 * may have to name a drug, and that is a decision for the client.
 * Before / after: kept from the first review filter. The rollout plan bars
 * before-and-after images on a landing page. This holds a review to the same.
 */
export const AD_FLAGGED_IN_REVIEWS = /\bbotox\b|\bbotulinum\b|\bbefore\s*(?:\/|&|-|and)?\s*after\b/i;

/**
 * Leaves out the FAQs that ask these questions, word for word.
 *
 * WHY: some answers cannot be made ad-safe by taking words out. The claim is
 * made for the flagged treatments, so the sentence without them makes it for
 * something else, and a warning without "permanent" is a weaker warning. Such
 * a question is not on the landing page at all. It stays on the hub page.
 * Throws for a question the page does not have, as `adSafe` does for a stale
 * rewrite: the FAQ was reworded upstream and must be looked at again.
 */
export function withoutFaqs<F extends { q: string }>(name: string, faqs: F[], drop: string[] = []): F[] {
  const missing = drop.filter((q) => !faqs.some((f) => f.q === q));
  if (missing.length) {
    throw new Error(`landingV2 record "${name}": no FAQ asks:\n  ${missing.join("\n  ")}`);
  }
  return faqs.filter((f) => !drop.includes(f.q));
}

/**
 * One rewrite: the exact text in the shared copy, and what the landing page
 * says instead. The replacement only drops words or restates what the same
 * sentence already says. It never adds a claim.
 */
export type AdFix = readonly [from: string, to: string];

/**
 * Record keys whose values are not copy: file paths, icon markup, video ids,
 * class names, tracking keys. A path like "/images/treat-prp.png" is not a
 * word on the page.
 */
const NOT_COPY = new Set([
  "icon", "img", "desktop", "phone", "desktopClass", "phoneClass", "pos",
  "id", "slug", "page", "bookHref", "platform", "ig",
]);

/** Runs `fn` over every copy string in a record, at any depth. */
function mapCopy<T>(node: T, fn: (s: string) => string, key = ""): T {
  if (typeof node === "string") return (NOT_COPY.has(key) ? node : fn(node)) as T;
  // An array keeps its parent's key: `signs: ["…"]` is copy, a list of ids is not.
  if (Array.isArray(node)) return node.map((n) => mapCopy(n, fn, key)) as T;
  if (node && typeof node === "object") {
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, mapCopy(v, fn, k)])) as T;
  }
  return node;
}

/**
 * Applies a page's rewrites to every copy string in its record, then refuses
 * the record if a flagged word is still in it.
 *
 * It throws, and a record is built when its module loads, so a flagged word
 * stops `next build` instead of reaching a page an ad points at. It throws
 * for a rewrite that matched nothing too: that means the shared copy was
 * reworded upstream, and the rewrite must be looked at again rather than
 * left to stop applying in silence.
 *
 * `shared` rewrites are for sentences several conditions carry. They are
 * allowed to match nothing, because not every page has every sentence.
 */
export function adSafe<T>(name: string, record: T, fixes: AdFix[], shared: AdFix[] = []): T {
  const used = new Set<string>();
  const out = mapCopy(record, (s) =>
    [...fixes, ...shared].reduce((text, [from, to]) => {
      if (!text.includes(from)) return text;
      used.add(from);
      return text.split(from).join(to);
    }, s),
  );

  const stale = fixes.filter(([from]) => !used.has(from)).map(([from]) => from);
  const left: string[] = [];
  mapCopy(out, (s) => {
    if (AD_FLAGGED.test(s)) left.push(s);
    return s;
  });

  if (stale.length || left.length) {
    throw new Error(
      `landingV2 record "${name}" is not ad-safe.\n` +
        (left.length ? `Flagged word still in:\n  ${left.join("\n  ")}\n` : "") +
        (stale.length ? `Rewrite matched nothing (was the shared copy reworded?):\n  ${stale.join("\n  ")}\n` : ""),
    );
  }
  return out;
}

/**
 * The same refusal for a record as edited in Sanity: no rewrites, just the
 * check. A flagged word typed into an ad page stops the build, so the edit
 * never reaches the page an ad points at; the live site stays as it was.
 */
export function assertAdSafe<T>(name: string, record: T): T {
  const left: string[] = [];
  mapCopy(record, (s) => {
    if (AD_FLAGGED.test(s)) left.push(s);
    return s;
  });
  if (left.length) {
    throw new Error(
      `Ad page "${name}" as edited in Sanity uses a word Google Ads refuses ` +
        `(cure, guarantee, best, PRP, stem cell, regenerative, prolotherapy, a percentage, ...). ` +
        `Change it in Sanity and publish again:\n  ${left.join("\n  ")}\n`,
    );
  }
  return record;
}
