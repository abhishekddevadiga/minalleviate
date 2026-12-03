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
  if (Array.isArray(local) && Array.isArray(cms)) {
    // Items keep the local item's fields the CMS does not carry, matched by
    // position (icons, positions on the figure and the like stay in code).
    return cms.map((item, i) => (isObject(item) && isObject(local[i]) ? withCms(local[i], item) : item)) as T;
  }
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
