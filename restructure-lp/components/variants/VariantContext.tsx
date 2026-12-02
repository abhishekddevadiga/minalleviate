"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  DEFAULT_CHOICE,
  LIVE_CHOICE,
  VARIANT_KEYS,
  parseChoice,
  type SectionKey,
  type VariantChoice,
  type VariantId,
  type VariantKey,
} from "./variants";

/** Space left between the sticky header and a section the switcher scrolls to. */
const SCROLL_GAP = 12;

type VariantState = {
  choice: VariantChoice;
  choose: (key: VariantKey, id: string) => void;
  reset: () => void;
  anchor: (key: SectionKey, node: HTMLElement | null) => void;
};

// Outside a provider: the defaults, and nothing to change them with. Only the
// -v2 pages have a provider, so every other page draws `current`.
const VariantContext = createContext<VariantState>({
  choice: DEFAULT_CHOICE,
  choose: () => {},
  reset: () => {},
  anchor: () => {},
});

/** The query for a choice, on top of whatever else the URL carries (utm, gclid). */
function writeQuery(choice: VariantChoice, start: VariantChoice) {
  const q = new URLSearchParams(window.location.search);
  // A default is left out, so a link names only what differs from today.
  for (const k of VARIANT_KEYS) {
    if (choice[k] === start[k]) q.delete(k);
    else q.set(k, choice[k]);
  }
  const s = q.toString();
  // `history.state` passed back as it is: the App Router keeps its own entry there.
  window.history.replaceState(window.history.state, "", `${window.location.pathname}${s ? `?${s}` : ""}${window.location.hash}`);
}

/**
 * Holds the variant choice of one page body. LandingBody wraps <main> in it on
 * the pages in COMPARE_PAGES (restructure-lp/pages.ts), and on no other page.
 *
 * The query is read after mount, not with useSearchParams: the page stays
 * static with no Suspense boundary, and the first paint is always LIVE_CHOICE
 * with the page's own `base` over it (LandingRecord.variants).
 */
export function VariantProvider({ children, base }: { children: ReactNode; base?: Partial<VariantChoice> }) {
  // The start choice from the first paint: the server renders it too, so the
  // picked designs show with no swap after mount. Fixed for the page's life.
  const [start] = useState<VariantChoice>(() => ({ ...LIVE_CHOICE, ...base }));
  const [choice, setChoice] = useState<VariantChoice>(start);
  const nodes = useRef(new Map<SectionKey, HTMLElement>());
  const hydrated = useRef(false);
  const scrollTo = useRef<SectionKey | null>(null);

  useEffect(() => {
    hydrated.current = true;
    setChoice(parseChoice(window.location.search, start));
  }, [start]);

  // After the chosen section has rendered: bring it under the sticky header,
  // which on these pages is the header and the strip under it in one sticky
  // block (LandingHeader.tsx). A jump, not the page's smooth scroll: images
  // that load on the way down move the target while a smooth scroll runs.
  useEffect(() => {
    const key = scrollTo.current;
    scrollTo.current = null;
    const node = key && nodes.current.get(key);
    if (!node) return;
    const top = document.querySelector("header")?.parentElement?.getBoundingClientRect().bottom ?? 0;
    window.scrollTo({ top: node.getBoundingClientRect().top + window.scrollY - Math.max(0, top) - SCROLL_GAP, behavior: "instant" });
  }, [choice]);

  const choose = useCallback(
    (key: VariantKey, id: string) => {
      const next = { ...choice, [key]: id } as VariantChoice;
      if (key !== "motion") scrollTo.current = key as SectionKey;
      setChoice(next);
      writeQuery(next, start);
    },
    [choice, start],
  );

  const reset = useCallback(() => {
    setChoice(start);
    writeQuery(start, start);
  }, [start]);

  const anchor = useCallback((key: SectionKey, node: HTMLElement | null) => {
    if (!node) return void nodes.current.delete(key);
    nodes.current.set(key, node);
    // A section mounted after the first render missed the scroll-reveal scan
    // (components/ui/ScrollAnimations.tsx), and a `.reveal-section` it never
    // saw stays at opacity 0. A swapped-in variant shows at once instead.
    if (hydrated.current) {
      const els = [node, ...node.querySelectorAll<HTMLElement>(".reveal-section")];
      for (const el of els) el.classList.add("is-visible");
      // A layout effect inside the section (the 3D carousel measures its
      // cards) can style it hidden before this runs, so the class starts the
      // 0.7s rise instead, and the scroll to the section landed 36px short.
      for (const el of els) for (const a of el.getAnimations()) a.finish();
    }
  }, []);

  return <VariantContext.Provider value={{ choice, choose, reset, anchor }}>{children}</VariantContext.Provider>;
}

/**
 * The variant chosen for one key: `useVariant("doctors")` is "current",
 * "carousel3d", "faces" or "stack". Always the first option (`current`, or
 * `auto` for motion) outside a compare page.
 */
export function useVariant<K extends VariantKey>(key: K): VariantId<K> {
  return useContext(VariantContext).choice[key];
}

/**
 * The ref for the root element of a section, whatever its variant. The
 * switcher scrolls to it, and a variant swapped in later is revealed through
 * it. Every variant of a section must put it on its root element.
 */
export function useSectionRef(key: SectionKey) {
  const { anchor } = useContext(VariantContext);
  return useCallback((node: HTMLElement | null) => anchor(key, node), [anchor, key]);
}

/** The switcher's handle on the choice. Not for section files. */
export const useVariantState = () => useContext(VariantContext);
