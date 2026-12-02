"use client";

import { useEffect, useId, useRef, useState } from "react";
import { VARIANTS, VARIANT_KEYS, type VariantKey } from "./variants";
import { useVariantState } from "./VariantContext";

/** How long "Copied" stays on the copy button. */
const COPIED_MS = 2000;

/**
 * Below 900px the phone CTA bar (ui/MobileCTABar.tsx) is fixed to the foot of
 * the screen: 52px cells, a 1px rule and the safe area, so 60px in all. The
 * tab and the sheet sit on top of it, never over it.
 */
const ABOVE_CTA_BAR = "max-[900px]:bottom-[calc(60px+env(safe-area-inset-bottom))]";
/** The tab keeps a 12px gap over the bar. */
const TAB_ABOVE_CTA_BAR = "max-[900px]:bottom-[calc(72px+env(safe-area-inset-bottom))]";

/**
 * The internal "Compare designs" tool of the -v2 pages: a tab on the
 * left edge, and a sheet with one segmented control for each key in VARIANTS.
 * A tap on an option swaps that section live, closes the sheet and brings the
 * section's top under the header. The URL keeps the choice, so a link to one
 * combination can go to the client.
 *
 * The tab is 24px wide, the width of the page's side gutter: the first pill, 172x42
 * at the foot of a phone, sat on the text of the cards it scrolled past.
 *
 * The sheet closes after a choice: open, it hid the lower half of a phone, so
 * the section that had just changed showed only its first lines. One more tap
 * on the tab brings it back, with the choice as it was.
 *
 * The team's tool, not part of the design: azure and lime like the rest of the
 * page, but labelled for what it is. LandingBody renders it only on a compare page.
 */
export default function VariantSwitcher() {
  const { choice, choose, reset } = useVariantState();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const sheetId = useId();
  const tab = useRef<HTMLButtonElement>(null);

  // Focus goes back to the tab, not to the top of the page, when the sheet shuts.
  const close = () => {
    setOpen(false);
    tab.current?.focus({ preventScroll: true });
  };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      tab.current?.focus({ preventScroll: true });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), COPIED_MS);
    } catch {
      // No clipboard (an http preview, an old browser): show the link to copy by hand.
      window.prompt("Copy this link", window.location.href);
    }
  };

  const headBtn =
    "press inline-flex min-h-[40px] shrink-0 cursor-pointer items-center justify-center rounded-[10px] px-3 font-sans text-[13px] font-bold";

  return (
    <>
      <button
        ref={tab}
        type="button"
        aria-label="Compare designs"
        title="Compare designs"
        aria-expanded={open}
        aria-controls={sheetId}
        onClick={() => setOpen((o) => !o)}
        className={`press fixed bottom-6 left-0 z-[45] flex h-14 w-6 cursor-pointer items-center justify-center rounded-r-[12px] border border-l-0 border-lime/60 bg-azure-deep text-lime shadow-float ${TAB_ABOVE_CTA_BAR}`}
      >
        <svg width={14} height={14} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} strokeLinecap="round" aria-hidden>
          <rect x="3" y="4" width="7" height="16" rx="1.5" />
          <rect x="14" y="4" width="7" height="16" rx="1.5" />
        </svg>
      </button>

      {open && (
        <>
          {/* A tap outside closes the sheet. It stops short of the CTA bar. */}
          <div aria-hidden onClick={close} className={`fixed inset-x-0 bottom-0 top-0 z-[70] bg-azure-deep/20 ${ABOVE_CTA_BAR}`} />
          {/* At most 45% of a phone's height, so most of the page stays in view;
              the rows scroll inside it. */}
          <div
            id={sheetId}
            role="dialog"
            aria-label="Compare designs"
            className={`fixed bottom-0 left-0 right-0 z-[71] flex max-h-[45vh] flex-col rounded-t-[20px] border border-card-border bg-white shadow-float ${ABOVE_CTA_BAR} min-[901px]:bottom-6 min-[901px]:left-10 min-[901px]:right-auto min-[901px]:max-h-[80vh] min-[901px]:w-[440px] min-[901px]:rounded-[20px]`}
          >
            <div className="flex items-center gap-1 border-b border-card-border py-[6px] pl-4 pr-1">
              <p className="mr-auto min-w-0 truncate font-sans text-[15px] font-bold text-azure">Compare designs</p>
              <button type="button" onClick={copyLink} className={`${headBtn} bg-lime text-ink hover:bg-lime-hover`}>
                {copied ? "Copied" : "Copy link"}
              </button>
              <button type="button" onClick={reset} className={`${headBtn} text-azure hover:bg-cream`}>
                Reset
              </button>
              <button
                type="button"
                onClick={close}
                aria-label="Close"
                className="press flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-azure hover:bg-cream"
              >
                <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" aria-hidden>
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto overscroll-contain px-4 pb-2 pt-1">
              {VARIANT_KEYS.map((key) => (
                <Row
                  key={key}
                  k={key}
                  chosen={choice[key]}
                  onChoose={(id) => {
                    choose(key, id);
                    close();
                  }}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </>
  );
}

/** One key: its label over a segmented control of its options. */
function Row({ k, chosen, onChoose }: { k: VariantKey; chosen: string; onChoose: (id: string) => void }) {
  const { label, options } = VARIANTS[k];
  return (
    <div className="py-[6px]">
      <p className="mb-1 font-sans text-[11px] font-bold uppercase tracking-[1.4px] text-teal">{label}</p>
      <div role="radiogroup" aria-label={label} className="flex gap-1 rounded-[12px] bg-cream p-1">
        {Object.entries(options).map(([id, text]) => {
          const on = id === chosen;
          // A label may break onto two lines: the doctors row holds five
          // options, and "Turning reel" spilled over its neighbour at 390px.
          return (
            <button
              key={id}
              type="button"
              role="radio"
              aria-checked={on}
              onClick={() => onChoose(id)}
              className={`press min-h-[40px] min-w-0 flex-1 cursor-pointer rounded-[9px] px-2 font-sans text-[13px] font-bold leading-[1.15] transition-colors ${
                on ? "bg-azure text-white shadow-card-sm" : "text-azure hover:bg-white"
              }`}
            >
              {text}
            </button>
          );
        })}
      </div>
    </div>
  );
}
