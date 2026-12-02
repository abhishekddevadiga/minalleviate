/**
 * The words a paid landing page must not show. THE list: the only one.
 *
 * The /lp* pages are Google Ads destinations. Ads disapproves a page for a
 * cure, guarantee or "best" claim, for a quoted success percentage, and for
 * the treatments its healthcare policy calls unproven: PRP, stem cell and
 * cell therapy, prolotherapy, anything "regenerative". The words are the ones
 * in docs/rollout-plan.md, "Flagged words".
 *
 * Three guards read it, so they cannot drift apart:
 *   - `adSafe` below, over the copy of every landing record;
 *   - the clip filter in ./build.ts and ./shoulder-pain.ts, over the video titles;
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
    throw new Error(`landing record "${name}": no FAQ asks:\n  ${missing.join("\n  ")}`);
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
 * class names, tracking keys. A path like "/images/treatments/prp.png" is not a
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
 * The landing page copy as it stood before the site pages took the NMC
 * rewrites of 15 Oct 2026: [site text, landing page text].
 *
 * WHY: the condition pages and the /lp* pages read the same copy from
 * data/conditionPages.ts. The site copy is now rewritten to the NMC
 * guidelines of 6 Oct 2026. The landing page copy waits for the client's
 * decision (NMC audit items N43 and N44), so it must not change yet. Each
 * pair puts the old words back on the landing pages only, before the page's
 * own rewrites run. Not checked for a match: one pair serves several pages.
 *
 * REVIEW: remove a pair when the client approves the new words for the ads.
 */
export const LP_HELD_COPY: AdFix[] = [
  ["NON-SURGICAL ", "SURGERY-FREE "],
  ["we treat knee pain with evidence-based, minimally invasive care, without an operation.",
    "we treat knee pain at its root with evidence-based, minimally invasive care - relieving pain and restoring movement without the risks, cost or downtime of an operation."],
  ["aimed at relieving pain and restoring mobility without surgery.", "aimed at relieving pain and restoring mobility without the risks of surgery."],
  ["At Alleviate Pain Clinic, we treat neck pain without surgery, through precise diagnosis and minimally invasive, image-guided interventions.",
    "At Alleviate Pain Clinic, nearly all neck pain is treated without surgery - through precise diagnosis and minimally invasive, image-guided interventions that relieve pain and restore movement."],
  ["early diagnosis matters. We treat elbow pain without surgery, using regenerative therapies, image-guided injections, and physiotherapy.",
    "early diagnosis is the key to lasting recovery. We treat elbow pain entirely without surgery, using regenerative therapies, precise image-guided injections, and physiotherapy."],
  ["with non-surgical treatment - PRP, prolotherapy, guided injections, physiotherapy, and ergonomic retraining.",
    "with a regenerative-first approach - PRP, prolotherapy, guided injections, physiotherapy, and ergonomic retraining - to restore pain-free function without surgery."],
  ["build a customised, non-surgical treatment plan, which can include regenerative medicine.",
    "build a customised, fully non-surgical treatment path - using regenerative medicine to restore function and help you postpone or avoid hip replacement."],
  ["orthotics, and rehabilitation.", "orthotics, and rehabilitation - so you can get back on your feet quickly."],
  ["We create a personalised recovery plan.", "We create a personalised recovery plan for long-term relief."],
  ["We build a personalised recovery plan.", "We build a personalised recovery plan for long-term relief."],
  ["Often, yes. Many knee conditions", "Yes. The majority of knee conditions"],
  ["Often, yes. Many back and spine conditions", "Yes. The majority of back and spine conditions"],
  ["are often treated with non-surgical care such as regenerative injections, physiotherapy, and image-guided procedures.",
    "respond very well to non-surgical care such as regenerative injections, physiotherapy, and image-guided procedures."],
  ["These localised therapies aim to reduce inflammation and restore movement.",
    "These localised therapies reduce inflammation, restore movement, and help avoid invasive surgery and long recovery periods."],
  ["Recovery varies with the condition and its severity. Your specialist will explain what to expect for your diagnosis.",
    "Recovery varies with the condition and its severity, but most patients experience meaningful improvement within a few weeks, with progressive gains as the tissue heals and rehabilitation continues."],
  ["Often, yes. Many neck conditions are treated with non-surgical care such as", "Yes. The vast majority of neck conditions respond to non-surgical care such as"],
  ["lifestyle modification - tailored to your diagnosis.", "lifestyle modification - focused on relief, healing, and restored function without surgical risk."],
  ["Often, yes. Options include physiotherapy, prolotherapy, PRP, and adipose-derived cell therapy. Your specialist will advise which suits your case.",
    "Yes. Physiotherapy, prolotherapy, PRP, and adipose-derived cell therapy reduce inflammation, heal tissue, and restore movement - helping many patients postpone or avoid hip replacement altogether."],
  ["Recovery time varies with the condition and the treatment. Your specialist will explain what to expect for your diagnosis.",
    "Mild to moderate cases usually improve within 2-6 weeks. Regenerative treatments such as PRP and adipose-derived cell therapy reach their full effect over 8-12 weeks."],
  ["Often, yes. Options include physiotherapy, PRP, shockwave therapy, orthotics, and guided exercise. Surgery is considered only after a thorough non-surgical course.",
    "Yes - for most patients. Physiotherapy, PRP, shockwave therapy, orthotics, and guided exercise resolve the majority of cases; surgery is considered only after a thorough non-surgical course fails."],
  ["For stubborn heel pain, one option is image-guided PRP", "Our signature protocol for stubborn heel pain is image-guided PRP"],
  ["- aimed at reducing dependence on daily medication.", "- aimed at lasting relief without dependence on daily medication."],
  ["Most patients are treated with image-guided injections, regenerative therapies, and structured rehabilitation.",
    "Most patients improve with image-guided injections, regenerative therapies, and structured rehabilitation."],
  ["When conservative care isn't enough, the options include nerve blocks, image-guided corticosteroid injections, and radiofrequency ablation.",
    "When conservative care isn't enough: nerve blocks, image-guided corticosteroid injections, and radiofrequency ablation offer powerful, lasting relief."],
];

/**
 * Applies LP_HELD_COPY and then a page's rewrites to every copy string in its
 * record, then refuses the record if a flagged word is still in it.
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
    [...LP_HELD_COPY, ...fixes, ...shared].reduce((text, [from, to]) => {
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
      `landing record "${name}" is not ad-safe.\n` +
        (left.length ? `Flagged word still in:\n  ${left.join("\n  ")}\n` : "") +
        (stale.length ? `Rewrite matched nothing (was the shared copy reworded?):\n  ${stale.join("\n  ")}\n` : ""),
    );
  }
  return out;
}

/**
 * The doctors' clips an ad landing page can show: YouTube only, three at
 * most, and none whose title the ads would flag (PRP, prolotherapy and the
 * rest). The client asked for filtered, educational clips (call of
 * 19 Oct 2026). The check reads the title and a list of thumbnails, not
 * what the clip says.
 */
export function adSafeVideos<V extends { id: string; title: string; platform?: string }>(videos: V[] = []): V[] {
  return videos
    .filter((v) => v.platform !== "instagram" && !AD_FLAGGED.test(v.title) && !FLAGGED_THUMBNAILS.has(v.id))
    .slice(0, 3);
}

/**
 * Clips whose YouTube thumbnail shows a flagged word, though the title does
 * not. Read by eye on 19 Oct 2026 for the first clips of the knee, shoulder,
 * back and neck pages. "vP0fVY9Idj8" shows "PROLOTHERAPY".
 */
const FLAGGED_THUMBNAILS = new Set(["vP0fVY9Idj8"]);
