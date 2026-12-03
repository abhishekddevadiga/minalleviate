// Content that editors manage in Sanity, laid over the copy kept in the repo.
//
// Each editable page or settings block has a local copy (data/local/*.ts) and
// a file written at build time by scripts/sanity-pull.mjs (data/cms/*.json).
// The CMS file is `{}` when Sanity is not connected, and the local copy is
// used as it is.
//
// The merge is field by field, so a field an editor leaves empty, or a field
// added to the code after the content was imported, falls back to the local
// copy instead of leaving a hole in the page. A list from the CMS replaces the
// local list whole: editors add, remove and reorder items.

type Plain = Record<string, unknown>;

const isObject = (v: unknown): v is Plain => typeof v === "object" && v !== null && !Array.isArray(v);
const isEmpty = (v: unknown) =>
  v === undefined || v === null || v === "" || (Array.isArray(v) && v.length === 0);

export function withCms<T>(local: T, cms: unknown): T {
  if (isEmpty(cms)) return local;
  if (isObject(local) && isObject(cms)) {
    const out: Plain = { ...local };
    for (const [k, v] of Object.entries(cms)) out[k] = k in local ? withCms(local[k], v) : v;
    return out as T;
  }
  // A list is taken whole, items as the editor left them: filling an item's
  // empty field from the local item in the same position would hand it a
  // neighbour's picture once an item is removed. Fields that stay in code
  // (icons, markers) are put back by the data module that owns them, or below.
  if (Array.isArray(local) && Array.isArray(cms)) return withIcons(local, cms) as T;
  return cms as T;
}

/**
 * A headline as editors write it: `*word*` takes the page's accent style,
 * `**word**` is bold, and a new line is a line break. Returns the pieces in
 * order so a component can wrap each in its own markup.
 */
export type Run = { text: string; accent?: boolean; bold?: boolean; br?: boolean };

export function runs(text: string): Run[] {
  const out: Run[] = [];
  text.split("\n").forEach((line, li) => {
    if (li > 0) out.push({ text: "", br: true });
    for (const part of line.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/)) {
      if (!part) continue;
      if (part.startsWith("**")) out.push({ text: part.slice(2, -2), bold: true });
      else if (part.startsWith("*")) out.push({ text: part.slice(1, -1), accent: true });
      else out.push({ text: part });
    }
  });
  return out;
}

/**
 * A set of pages keyed by slug (condition hubs, ...), each laid over its local
 * copy. Pages exist because the code routes them, so a slug only in the CMS is
 * ignored rather than becoming a page with no template behind it.
 */
export function withCmsBySlug<T>(local: Record<string, T>, cms: Record<string, unknown>): Record<string, T> {
  return Object.fromEntries(Object.entries(local).map(([slug, page]) => [slug, withCms(page, cms[slug])]));
}

/**
 * One exported value of a content module (data/aboutPage.ts, ...), with the
 * Sanity version laid over it. `cms` is the module's own file
 * (data/cms/content/<module>.json, written by scripts/sanity-pull.mjs; `{}`
 * when not connected), so a page only ships its own content. Wraps the value
 * where it is declared, so the module's other exports read the edited version.
 */
export function fromCms<T>(cms: object, key: string, local: T): T {
  return withCms(local, (cms as Record<string, unknown>)[key]);
}

const ITEM_KEYS = ["title", "name", "label", "text", "q"];

/**
 * SVG icons stay in code (Sanity has no field for them). A list item from the
 * CMS takes the icon of its local twin, found by its title or name, or of the
 * item that was in its place.
 */
function withIcons(local: unknown[], cms: unknown[]): unknown[] {
  const withIcon = local.filter((x): x is Plain => isObject(x) && typeof x.icon === "string");
  if (!withIcon.length) return cms;
  return cms.map((item, i) => {
    if (!isObject(item) || typeof item.icon === "string") return item;
    const twin = withIcon.find((l) => ITEM_KEYS.some((k) => typeof l[k] === "string" && l[k] === item[k]));
    return { ...item, icon: (twin ?? withIcon[i % withIcon.length]).icon };
  });
}
