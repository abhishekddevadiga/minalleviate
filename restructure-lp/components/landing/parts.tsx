import type { CSSProperties } from "react";
import { bodyDark, bodyLight, eyebrow, eyebrowLight, h2, h2Light } from "@/restructure-lp/components/ui/tokens";

/**
 * Small pieces the page body and its section files share. No "use client":
 * the server body and the client section files (components/variants/) both
 * import them, and a constant from a client module would reach a server
 * component as a client reference, not as its value (see ui/tokens.ts).
 */

/** A list band is drawn only when its list has something in it. */
export function has<T>(list?: T[]): list is T[] {
  return !!list && list.length > 0;
}

/**
 * A grid whose column count follows the length of a record's list, where a
 * fixed `grid-cols-4` would leave a hole or wrap an orphan. Tailwind cannot
 * build a class from a number at run time, so the count goes in through a
 * custom property and one static class reads it. The `max-[…]` column classes
 * beside it still win below their breakpoints.
 */
export const GRID_COLS_VAR = "grid-cols-[repeat(var(--cols),minmax(0,1fr))]";
export const cols = (n: number) => ({ "--cols": n }) as CSSProperties;

export function SectionHead({
  kicker,
  title,
  intro,
  light = false,
}: {
  kicker: string;
  title: string;
  intro?: string;
  /** Set on the cream/white bands — teal kicker and azure heading. */
  light?: boolean;
}) {
  return (
    <div className="max-w-[760px]">
      <div className={light ? eyebrowLight : eyebrow}>{kicker}</div>
      <h2 className={light ? h2Light : h2}>{title}</h2>
      {intro && <p className={`mt-[18px] ${light ? bodyLight : bodyDark}`}>{intro}</p>}
    </div>
  );
}
