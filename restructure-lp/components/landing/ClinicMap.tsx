"use client";

import Image from "next/image";
import { useRef, useState, type FocusEvent, type PointerEvent, type Ref } from "react";
import { locations } from "@/restructure-lp/data/locations";
import { branchImages, photoAlt } from "@/restructure-lp/data/branchImages";
import clinicMap from "@/restructure-lp/data/clinicMap.json";
import { CLINICS_ID } from "@/restructure-lp/data/landing/record";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import { bodyLight, eyebrowLight, h2Light, headGap, sectionPad } from "@/restructure-lp/components/ui/tokens";

/**
 * Which frame of each branch's own shoot heads its row, by index into
 * `branchImages(slug).gallery`. The reception with the Alleviate sign in each.
 * A branch with a `thumb` (Indiranagar) uses that instead, as the client
 * chose it.
 */
const COVER_FRAME: Record<string, number> = {
  whitefield: 0,
  sadashivanagar: 2,
  jayanagar: 0,
  dasarahalli: 0,
};

/**
 * How far the city map grows toward a clinic before the locality map takes
 * over. The locality map is about 16 times closer. The city map stops short
 * of that and fades, so the zoom reads as one move without the blur of a
 * picture blown up 16 times.
 */
const ZOOM = 2.6;

/**
 * A pin this far right, in percent, has its name under it. Beside it, the
 * name ran off the map or into the next pin's name on a phone. Under it, the
 * name ends at the pin's right edge instead of centred: centred, "Whitefield"
 * (x 90) touched the map's right edge at 390px (live QA of 27 Oct 2026).
 */
const LABEL_UNDER_X = 70;

/** Where each clinic sits in the city map, in percent (scripts/build-clinic-map.mjs). */
const PINS: Record<string, { x: number; y: number }> = clinicMap.pins;

/** Space left between the sticky header and the map when a tap brings it on screen. */
const SCROLL_GAP = 12;

/**
 * Brings the map fully on screen, between the sticky header (the header and
 * the strip under it, LandingHeader.tsx) and the phone's quick-contact bar.
 * Nothing moves when it is already in full view.
 */
function bringIntoView(map: HTMLElement) {
  const top = document.querySelector("header")?.parentElement?.getBoundingClientRect().bottom ?? 0;
  const bottom = document.querySelector('nav[aria-label="Quick contact"]')?.getBoundingClientRect().top ?? window.innerHeight;
  const r = map.getBoundingClientRect();
  if (r.top >= top && r.bottom <= Math.min(bottom, window.innerHeight)) return;
  const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollBy({ top: r.top - Math.max(0, top) - SCROLL_GAP, behavior: smooth ? "smooth" : "instant" });
}

/** Map data credit. The licences of the data and the tiles ask for both. */
const MAP_CREDIT = "© OpenStreetMap contributors, © OpenMapTiles, OpenFreeMap";

function Pin({ on }: { on: boolean }) {
  return (
    <svg width="30" height="38" viewBox="-20 -60 40 62" className="drop-shadow-[0_2px_3px_rgba(0,0,0,.35)]" aria-hidden>
      <path
        d="M0 0C-6-10-20-22-20-36a20 20 0 1 1 40 0C20-22 6-10 0 0Z"
        className={`${on ? "fill-[#d93025]" : "fill-teal"} stroke-white transition-colors`}
        strokeWidth={3}
      />
      <circle cy="-36" r="7.5" className="fill-white" />
    </svg>
  );
}

/** A clinic's name on the map, in a white pill. */
const pinLabel = "whitespace-nowrap rounded-full bg-white px-[9px] py-[3px] font-sans text-[12.5px] font-bold text-azure shadow-card-sm";

/**
 * A branch's Google score in stars, down to the half star: 4.8, 4.7 and 4.6
 * all show four and a half. The client asked for stars and no number (call
 * notes of 19 Oct 2026), and a star count rounded down never claims more than
 * the listing shows.
 */
const starsOf = (score: number) => Math.floor(score * 2) / 2;

const STAR = "M12 2.5 14.9 8.6 21.5 9.4 16.6 14 17.9 20.6 12 17.3 6.1 20.6 7.4 14 2.5 9.4 9.1 8.6Z";
/** The left half of STAR, drawn over a grey star for a half star. */
const HALF_STAR = "M12 2.5V17.3L6.1 20.6 7.4 14 2.5 9.4 9.1 8.6Z";

function Stars({ value }: { value: number }) {
  return (
    <span className="flex gap-[2px]" aria-hidden>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} width="15" height="15" viewBox="0 0 24 24">
          <path d={STAR} fill={value >= i ? "#f4b400" : "#d9dfe1"} />
          {value < i && value >= i - 0.5 && <path d={HALF_STAR} fill="#f4b400" />}
        </svg>
      ))}
    </span>
  );
}

/**
 * The five clinics on a street map of Bengaluru, with a list beside it. It
 * takes the place of the Google rating cards, at the client's request (call
 * notes of 19 Oct 2026): a map with pins, stars and no rating figure, and no
 * link out to Google. The landing page keeps the visitor on the page.
 *
 * Point at a clinic in the list, or at its pin, and the map zooms in on its
 * locality. On a touch screen a tap does it, and a second tap zooms back out.
 *
 * Pictures of a map, not a live map: see scripts/build-clinic-map.mjs. The
 * five locality maps load only once a visitor points at the band, so a
 * visitor who never does pays for one picture.
 */
/**
 * `ref` is on the root section, for the compare switcher (components/variants/).
 *
 * `swipe`, the "clinics=swipe" variant: below 900px the clinics are one row of
 * cards to swipe, right under the map, in place of five rows under it (1,004px
 * on a phone, so a tap on a lower row zoomed a map that was off the screen).
 * A tap on a card also brings the map on screen if any of it is off.
 */
export default function ClinicMap({ ref, swipe = false }: { ref?: Ref<HTMLElement>; swipe?: boolean } = {}) {
  const [active, setActive] = useState<string | null>(null);
  const [warm, setWarm] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const focus = active ? PINS[active] : null;
  const activeClinic = locations.find((l) => l.slug === active);

  // A mouse points, a keyboard focuses, a finger taps. Each one alone, so a
  // tap does not also count as a focus or a hover and undo itself.
  const handlers = (slug: string) => ({
    onPointerEnter: (e: PointerEvent) => e.pointerType === "mouse" && setActive(slug),
    onPointerUp: (e: PointerEvent) => {
      if (e.pointerType === "mouse") return;
      if (swipe && active !== slug && mapRef.current) bringIntoView(mapRef.current);
      setActive((a) => (a === slug ? null : slug));
    },
    onFocus: (e: FocusEvent<Element>) => e.currentTarget.matches(":focus-visible") && setActive(slug),
    onBlur: () => setActive(null),
  });
  // A mouse leaving a list row ends its zoom. A pin does not end it: the zoom
  // grows the city away from under the cursor and covers it with the locality,
  // so the pin left the cursor, the zoom ended, the pin came back under it and
  // zoomed again, six times in three seconds with the mouse held still. The
  // zoom of a pin ends when the mouse leaves the whole map instead.
  const endHover = (e: PointerEvent) => e.pointerType === "mouse" && setActive(null);

  return (
    <section
      ref={ref}
      id={CLINICS_ID}
      className={`reveal-section scroll-mt-[150px] bg-cream ${sectionPad}`}
      onPointerEnter={() => setWarm(true)}
      onFocus={() => setWarm(true)}
    >
      <div className="mx-auto max-w-content px-6">
        <div className="max-w-[760px]">
          <div className={eyebrowLight}>Our clinics</div>
          <h2 className={h2Light}>{locations.length} clinics across Bengaluru</h2>
          <p className={`mt-[18px] ${bodyLight}`}>Visit the clinic nearest to you.</p>
        </div>

        <div className={`${headGap} grid grid-cols-[1.15fr_1fr] items-center gap-8 max-[900px]:grid-cols-1 max-[900px]:gap-5`}>
          {/* --- The map --- */}
          <div
            ref={mapRef}
            onPointerLeave={endHover}
            role="img"
            aria-label={`Map of Bengaluru with the ${locations.length} Alleviate clinics: ${locations.map((l) => `${l.name}, ${l.area}`).join("; ")}`}
            className="relative aspect-[6/5] overflow-hidden rounded-[20px] border border-card-border bg-[#f2efe9] shadow-card-sm"
          >
            {/* The city, with every pin. It grows toward the picked clinic
                and fades as the locality map comes in. */}
            <div
              style={focus ? { transformOrigin: `${focus.x}% ${focus.y}%`, transform: `scale(${ZOOM})`, opacity: 0 } : undefined}
              className="absolute inset-0 motion-safe:transition-[transform,opacity] motion-safe:duration-700 motion-safe:ease-in-out"
            >
              <Image src="/images/map/bengaluru.webp" alt="" fill sizes="(max-width: 900px) 100vw, 640px" className="object-cover" />
              {locations.map((l) => {
                const at = PINS[l.slug];
                const under = at.x > LABEL_UNDER_X;
                return (
                  <div
                    key={l.slug}
                    style={{ left: `${at.x}%`, top: `${at.y}%` }}
                    className="absolute flex -translate-x-1/2 -translate-y-full cursor-pointer flex-col items-center"
                    {...handlers(l.slug)}
                  >
                    <span className={`${pinLabel} absolute ${under ? "right-0 top-[42px]" : "left-[22px] top-[6px]"}`}>{l.name}</span>
                    <Pin on={false} />
                  </div>
                );
              })}
            </div>

            {/* The localities. Each fades in over the city as it zooms. */}
            {warm &&
              locations.map((l) => (
                <div
                  key={l.slug}
                  className={`absolute inset-0 motion-safe:transition-[opacity,transform] motion-safe:duration-500 ${active === l.slug ? "scale-100 opacity-100 motion-safe:delay-200" : "pointer-events-none scale-[.6] opacity-0"}`}
                >
                  <Image src={`/images/map/${l.slug}.webp`} alt="" fill sizes="(max-width: 900px) 100vw, 640px" className="object-cover" />
                </div>
              ))}

            {/* The picked clinic, at the centre of its locality map. */}
            <div
              className={`pointer-events-none absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-full flex-col items-center transition-opacity ${activeClinic ? "opacity-100 duration-300 motion-safe:delay-500" : "opacity-0 duration-150"}`}
            >
              <span className={`${pinLabel} mb-1 text-[13.5px]`}>Alleviate {activeClinic?.name}</span>
              <Pin on />
            </div>

            <p className="absolute bottom-0 right-0 rounded-tl-[8px] bg-white/80 px-2 py-[2px] text-[10px] text-muted max-[600px]:text-[9px]">
              {MAP_CREDIT}
            </p>
          </div>

          {/* --- The list --- */}
          {/* Swipe: one row of cards that each show a little of the next, edge
              to edge on the screen. Above 900px it is the list beside the map.
              `relative` makes the row the containing block of each card's
              sr-only star text. Without it those absolute spans escaped the
              row's clip, out to x=1248, and a phone widened the whole page. */}
          <ul
            className={`flex flex-col gap-3 ${swipe ? "max-[900px]:relative max-[900px]:-mx-6 max-[900px]:snap-x max-[900px]:snap-mandatory max-[900px]:scroll-px-6 max-[900px]:flex-row max-[900px]:overflow-x-auto max-[900px]:px-6 max-[900px]:pb-1 max-[900px]:[scrollbar-width:none]" : "max-[600px]:gap-2"}`}
          >
            {locations.map((l) => {
              // No stock fallback: a stock room under a branch's name shows a
              // clinic that is not there. Photo draws a placeholder instead.
              const own = branchImages(l.slug);
              const photo = own?.thumb ?? own?.gallery[COVER_FRAME[l.slug] ?? 0];
              const stars = l.rating && starsOf(l.rating.score);
              const on = active === l.slug;
              return (
                <li key={l.slug} className={swipe ? "max-[900px]:w-[78%] max-[900px]:max-w-[320px] max-[900px]:shrink-0 max-[900px]:snap-start" : undefined}>
                  <button
                    type="button"
                    aria-pressed={on}
                    {...handlers(l.slug)}
                    onPointerLeave={endHover}
                    className={`flex w-full items-center gap-4 rounded-[16px] ${swipe ? "h-full " : ""}border bg-white p-3 text-left transition-colors max-[600px]:gap-3 max-[600px]:p-2 ${on ? "border-teal shadow-card-sm" : "border-card-border"}`}
                  >
                    <Photo
                      src={photo}
                      alt={photo ? photoAlt(l.slug, photo, `Reception at Alleviate ${l.name}`) : `Alleviate ${l.name}`}
                      className="aspect-[4/3] w-[88px] shrink-0 rounded-[10px]"
                      sizes="88px"
                    />
                    <span className="min-w-0">
                      <span className="block font-sans text-[16px] font-bold text-azure [overflow-wrap:anywhere]">{l.name}</span>
                      <span className="mt-[2px] block text-[13.5px] leading-[1.4] text-muted">{l.area}</span>
                      {stars && (
                        <span className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1">
                          <Stars value={stars} />
                          <span className="text-[12.5px] text-muted">on Google</span>
                          <span className="sr-only">: {stars} out of 5 stars or more</span>
                        </span>
                      )}
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
