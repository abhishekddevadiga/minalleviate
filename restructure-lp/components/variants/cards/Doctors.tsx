"use client";

import Image from "next/image";
import { useRef, useState, type PointerEvent, type ReactNode, type Ref } from "react";
import type { VideoTestimonial } from "@/restructure-lp/data/conditionPages";
import type { LandingDoctor } from "@/restructure-lp/data/landing/record";
import Registration from "@/restructure-lp/components/doctor/Registration";
import { Photo } from "@/restructure-lp/components/ui/Photo";
import VideoModal, { InstagramGlyph, PlayIcon, igGradient, isInstagram, thumbSrc } from "@/restructure-lp/components/ui/VideoModal";
import { has, SectionHead } from "@/restructure-lp/components/landing/parts";
import { copyLight, eyebrowCls, headGap, mutedLight, sectionPad } from "@/restructure-lp/components/ui/tokens";
import type { DoctorsProps } from "../DoctorsSection";
import Carousel3D, { ProgressFill, RevealCard, RING, focusRing, useAutoAdvance, useProgress } from "./Carousel3D";
import ChipPicker from "./ChipPicker";

/** Doctors and staff at the Sadashivanagar reception (scripts/build-clinic-photos.mjs). */
export const TEAM_PHOTO = "/images/clinic/sadashivanagar-team.webp";
export const TEAM_ALT = "Doctors and staff of Alleviate Pain Clinic at the Sadashivanagar reception";

/** Initials for the avatars, as the reference draws the doctors and reviewers. */
export const initials = (name: string) =>
  name
    .replace(/^Dr\.?\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

/**
 * The round face of the faces row, cut from the doctor's own portrait (`img`).
 * The clinic portraits (720x900) have the ALLEVIATE wall sign beside the head,
 * and a plain centred crop kept a fragment of it ("TE" beside the face). So
 * each crop is set by hand to hold the face and none of the letters: the
 * centre (`x`, `y`, as shares of the photo's width and height) and the share
 * of the photo's width the circle keeps (`w`). `r` is the photo's height over
 * its width. The square studio portraits need only a little zoom; a doctor
 * not listed gets STUDIO_CROP. Checked against each photo on 27 Oct 2026.
 */
const FACE_CROP: Record<string, { x: number; y: number; w: number; r?: number }> = {
  "dr-swagatesh-bastia": { x: 0.576, y: 0.4, w: 0.61, r: 1.25 },
  "dr-sitaara": { x: 0.667, y: 0.33, w: 0.58, r: 1.25 },
  "dr-tejaswini": { x: 0.52, y: 0.355, w: 0.58, r: 1.25 },
  "dr-shubha-v-hegde": { x: 0.5, y: 0.37, w: 0.6, r: 1.25 },
  "dr-pravallika-reddy": { x: 0.47, y: 0.31, w: 0.56 },
  "dr-santoshi-kurada": { x: 0.5, y: 0.33, w: 0.62 },
  // Already a close crop of the face.
  "dr-pramodh": { x: 0.5, y: 0.5, w: 1 },
};
const STUDIO_CROP = { x: 0.5, y: 0.36, w: 0.72 };

type Props = DoctorsProps & { ref: Ref<HTMLElement> };
/** The team photo, then each doctor: one list for the carousel, the faces and the stack. */
type Slide = { team: true } | { team?: false; doctor: LandingDoctor };

const slidesOf = (doctors: LandingDoctor[]): Slide[] => [{ team: true }, ...doctors.map((doctor) => ({ doctor }))];
const slideName = (s: Slide) => (s.team ? "The team" : s.doctor.name);

/**
 * The section around every doctors variant: band, heading, body, videos.
 * `overflow-x-clip`: the carousel runs to the screen edges (100vw, which
 * counts a desktop scroll bar), and the chip cards slide in from the side.
 */
function Band({ ref, hub, doctorVideos, children }: Pick<Props, "ref" | "hub" | "doctorVideos"> & { children: ReactNode }) {
  return (
    <section ref={ref} className={`reveal-section overflow-x-clip bg-cream ${sectionPad}`}>
      <div className="mx-auto max-w-content px-6">
        {/* As the current design: the ad pages keep the client's heading, a
            site page makes no comparison (NMC clause 8.3(ii)). */}
        {hub ? (
          <SectionHead kicker="The team" title="Our doctors" light />
        ) : (
          <SectionHead kicker="Our doctors" title="Real credentials, not one doctor stretched thin" light />
        )}
        <div className={headGap}>{children}</div>
        {has(doctorVideos) && <VideoSwipe videos={doctorVideos} />}
      </div>
    </section>
  );
}

const Initials = ({ d, className }: { d: LandingDoctor; className: string }) => (
  <span className={`flex items-center justify-center bg-teal font-display text-[30px] font-light text-white ${className}`}>{initials(d.name)}</span>
);

/**
 * The doctor's photo framed as the current cards frame it (DoctorsSection):
 * the clinic portraits' square `tile`, which holds the whole ALLEVIATE sign
 * beside the doctor, else the studio portrait from its top. For square boxes
 * only: any other shape cuts the sign.
 */
export function Portrait({ d, className, imgClassName = "", sizes }: { d: LandingDoctor; className: string; imgClassName?: string; sizes: string }) {
  if (!d.img) return <Initials d={d} className={className} />;
  return <Photo src={d.tile ?? d.img} alt="" className={`bg-white ${className}`} imgClassName={`${d.tile ? "" : "object-top"} ${imgClassName}`.trim()} sizes={sizes} />;
}

/** The face alone, in a circle (FACE_CROP). */
function RoundFace({ d, className, sizes }: { d: LandingDoctor; className: string; sizes: string }) {
  if (!d.img) return <Initials d={d} className={`rounded-full ${className}`} />;
  const c = FACE_CROP[d.slug] ?? STUDIO_CROP;
  const zoom = 1 / c.w;
  const r = c.r ?? 1;
  return (
    <span className={`relative block overflow-hidden rounded-full bg-white ${className}`}>
      {/* The photo, `zoom` times the circle's width, moved so the crop's
          centre is the circle's. `top` is a share of the circle's height,
          which is its width. */}
      <span
        className="absolute block"
        style={{ width: `${zoom * 100}%`, height: `${zoom * r * 100}%`, left: `${(0.5 - c.x * zoom) * 100}%`, top: `${(0.5 - c.y * zoom * r) * 100}%` }}
      >
        <Image src={d.img} alt="" fill sizes={sizes} className="object-cover" />
      </span>
    </span>
  );
}

/** Name, qualifications and registration: the back of a card, and the faces panel. */
function Credentials({ d, hub, big = false }: { d: LandingDoctor; hub: boolean; big?: boolean }) {
  const readLight = hub ? copyLight : mutedLight;
  return (
    <>
      <h3 className={`font-sans font-bold leading-[1.3] text-azure ${big ? "text-[17px] min-[901px]:text-[24px]" : "text-[17px]"}`}>{d.name}</h3>
      <p className={`mt-2 leading-[1.55] ${readLight} ${big ? "text-[14px] min-[901px]:mt-3 min-[901px]:text-[16.5px]" : "text-[14px]"}`}>{d.quals}</p>
      <Registration value={d.registration} className={`mt-1 leading-[1.45] ${readLight} ${big ? "text-[13px] min-[901px]:text-[14.5px]" : "text-[13px]"}`} />
    </>
  );
}

/** The doctors' faces in one overlapping row, as an app draws the members of a group. */
function FacePile({ doctors }: { doctors: LandingDoctor[] }) {
  return (
    <span aria-hidden className="mt-3 flex -space-x-2 min-[901px]:mt-4">
      {doctors
        .filter((d) => d.img)
        .map((d) => (
          <RoundFace key={d.slug} d={d} className="h-8 w-8 shrink-0 border-2 border-white min-[901px]:h-10 min-[901px]:w-10" sizes="80px" />
        ))}
    </span>
  );
}

/** One card of the carousel or the stack: the team photo, or a doctor whose back shows the credentials. */
function SlideCard({ s, active, hub, doctors }: { s: Slide; active: boolean; hub: boolean; doctors: LandingDoctor[] }) {
  if (s.team) {
    // The whole 3:2 photo at the top, as the doctors' photos sit, and its
    // caption under it: a square crop cut the people at each end. The card
    // is as tall as a doctor's (square photo and name), so the faces of the
    // doctors fill the rest, a preview of the cards that follow.
    return (
      <div className="flex h-full flex-col overflow-hidden rounded-[18px] border border-card-border bg-white shadow-card-sm">
        <Photo src={TEAM_PHOTO} alt="" className="aspect-[3/2] w-full shrink-0" sizes="(max-width: 600px) 80vw, 440px" />
        <div className="my-auto px-5 py-4">
          <p className={`text-[15px] leading-[1.5] min-[901px]:text-[16.5px] ${copyLight}`}>{TEAM_ALT}</p>
          <FacePile doctors={doctors} />
        </div>
      </div>
    );
  }
  const d = s.doctor;
  return (
    <RevealCard
      active={active}
      label={`${d.name}: show qualifications`}
      front={
        <>
          <Portrait d={d} className="aspect-square w-full" sizes="(max-width: 600px) 80vw, 440px" />
          <span className="block px-4 py-3 font-sans text-[16px] font-bold leading-[1.3] text-azure min-[901px]:px-5 min-[901px]:py-4 min-[901px]:text-[18px]">{d.name}</span>
        </>
      }
      back={
        <div className="my-auto">
          <Credentials d={d} hub={hub} />
        </div>
      }
    />
  );
}

/** `doctors=carousel3d`: the team photo, then one doctor at a time in the 3D row. */
export function DoctorsCarousel({ ref, doctors, doctorVideos, hub }: Props) {
  return (
    <Band ref={ref} hub={hub} doctorVideos={doctorVideos}>
      <Carousel3D items={slidesOf(doctors)} label="Our doctors" slideLabel={slideName} width="clamp(272px, 76vw, 420px)">
        {(s, active) => <SlideCard s={s} active={active} hub={hub} doctors={doctors} />}
      </Carousel3D>
    </Band>
  );
}

/**
 * One face of the faces row. The chosen face has a ring: it fills round over
 * the wait for the next face while the row moves by itself, and is whole while
 * it stands still.
 */
function FaceChip({ s, selected, since }: { s: Slide; selected: boolean; since: number | null }) {
  const ring = useProgress<SVGCircleElement>(since, RING);
  const face = "h-[62px] w-[62px] border-2 border-white min-[901px]:h-[78px] min-[901px]:w-[78px]";
  return (
    <span className="flex w-[72px] flex-col items-center gap-[6px] min-[901px]:w-[90px]">
      <span className={`relative block rounded-full p-[3px] ${selected ? (since === null ? "bg-gradient-to-tr from-teal to-lime" : "bg-teal/20") : "bg-card-border"}`}>
        {s.team ? (
          <Photo src={TEAM_PHOTO} alt="" className={`rounded-full ${face}`} sizes="80px" />
        ) : (
          <RoundFace d={s.doctor} className={face} sizes="140px" />
        )}
        {selected && since !== null && (
          <svg aria-hidden viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full -rotate-90">
            <circle ref={ring} cx="50" cy="50" r="47.5" fill="none" strokeWidth="5" pathLength={1} strokeDasharray="1" strokeDashoffset="1" className="stroke-teal" />
          </svg>
        )}
      </span>
      {/* The first name alone fits under the face; the full name is the chip's label. */}
      <span className={`w-full truncate text-center font-sans text-[12px] leading-[1.3] min-[901px]:text-[13px] ${selected ? "font-bold text-azure" : "text-muted"}`}>
        {s.team ? "The team" : s.doctor.name.replace(/^Dr\.?\s*/i, "").split(" ")[0]}
      </span>
    </span>
  );
}

/**
 * `doctors=faces`: a row of round faces, as a phone draws stories, and one
 * panel under it for the face that is picked. The team photo is the first face.
 * The panel is a picture and the text beside it, on a phone too: under the
 * picture the text made the band much taller. Every picture in the panel is
 * whole: the 3:2 team photo, the square portraits (Portrait).
 * On a desktop the team panel also lists the doctors, each a link to their
 * face: the caption alone left the right half of the panel empty (live QA,
 * 27 Oct 2026).
 */
export function DoctorsFaces({ ref, doctors, doctorVideos, hub }: Props) {
  const panel = "mx-auto flex h-full w-full max-w-[1000px] items-center gap-4 rounded-[18px] border border-card-border bg-white p-4 shadow-card-sm min-[901px]:gap-10 min-[901px]:p-6";
  return (
    <Band ref={ref} hub={hub} doctorVideos={doctorVideos}>
      <ChipPicker
        items={slidesOf(doctors)}
        label="Our doctors"
        name={slideName}
        chip={(s, selected, since) => <FaceChip s={s} selected={selected} since={since} />}
      >
        {(s, _, pick) =>
          s.team ? (
            <div className={panel}>
              <Photo src={TEAM_PHOTO} alt={TEAM_ALT} className="aspect-[3/2] w-[56%] shrink-0 rounded-[12px] min-[901px]:w-[540px]" sizes="(max-width: 900px) 56vw, 540px" />
              <div className="min-w-0">
                <p className={`text-[14px] leading-[1.5] min-[901px]:text-[18px] ${copyLight}`}>{TEAM_ALT}</p>
                <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-1 max-[900px]:hidden">
                  {doctors.map((d, i) => (
                    <li key={d.slug}>
                      <button
                        type="button"
                        onClick={() => pick(i + 1)}
                        className={`flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-[10px] text-left font-sans text-[14.5px] font-bold leading-[1.3] text-azure hover:text-teal ${focusRing}`}
                      >
                        <RoundFace d={d} className="h-9 w-9 shrink-0" sizes="72px" />
                        {d.name}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <div className={panel}>
              <Portrait d={s.doctor} className="aspect-square w-[40%] max-w-[150px] shrink-0 rounded-[12px] min-[901px]:w-[360px] min-[901px]:max-w-none" sizes="(max-width: 900px) 150px, 360px" />
              <div className="min-w-0">
                <Credentials d={s.doctor} hub={hub} big />
              </div>
            </div>
          )
        }
      </ChipPicker>
    </Band>
  );
}

/** How far a card must be dragged sideways to go to the back of the stack, px. */
const SWIPE_PX = 64;
/** Below this the drag was a tap, px. */
const TAP_SLOP_PX = 8;
/** The cards drawn behind the top one. */
const STACK_DEPTH = 2;
/** How far each card behind shows under the one above it, px. */
const STACK_STEP_PX = 12;

/**
 * `doctors=stack`: a deck of cards. A sideways swipe sends the top card to the
 * back, a tap shows the qualifications. The buttons under it do
 * the same for a mouse or a keyboard. On a desktop the top card's text stands
 * beside the deck, so the band is full and a mouse needs no tap.
 */
export function DoctorsStack({ ref, doctors, doctorVideos, hub }: Props) {
  const slides = slidesOf(doctors);
  const n = slides.length;
  const [top, setTop] = useState(0);
  const [dx, setDx] = useState(0);
  const start = useRef<number | null>(null);
  const dragged = useRef(false);
  const root = useRef<HTMLDivElement>(null);
  const { since } = useAutoAdvance(root, () => setTop((t) => (t + 1) % n));
  const shown = slides[top];

  const move = (by: number) => setTop((t) => (t + by + n) % n);
  const end = () => {
    if (start.current === null) return;
    start.current = null;
    if (Math.abs(dx) > SWIPE_PX) move(1);
    setDx(0);
  };
  const onMove = (e: PointerEvent) => {
    if (start.current === null) return;
    const d = e.clientX - start.current;
    if (Math.abs(d) > TAP_SLOP_PX) dragged.current = true;
    setDx(d);
  };

  const step = `press flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-card-border bg-white text-azure shadow-card-sm hover:text-teal ${focusRing}`;

  return (
    <Band ref={ref} hub={hub} doctorVideos={doctorVideos}>
      <div
        ref={root}
        role="region"
        aria-roledescription="card stack"
        aria-label="Our doctors"
        className="min-[901px]:mx-auto min-[901px]:grid min-[901px]:max-w-[1000px] min-[901px]:grid-cols-[420px_minmax(0,1fr)] min-[901px]:items-center min-[901px]:gap-14"
      >
        <div
          // pan-y: an upright swipe still scrolls the page, a sideways one is ours.
          className="mx-auto grid w-[min(100%,320px)] touch-pan-y select-none min-[901px]:w-full"
          style={{ paddingBottom: STACK_DEPTH * STACK_STEP_PX }}
          onPointerDown={(e) => {
            start.current = e.clientX;
            dragged.current = false;
          }}
          onPointerMove={onMove}
          onPointerUp={end}
          onPointerCancel={end}
          onPointerLeave={end}
          // A drag ends in a click on the card under it: not a tap, so no flip.
          onClickCapture={(e) => {
            if (!dragged.current) return;
            dragged.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {slides.map((s, i) => {
            const depth = (i - top + n) % n;
            const isTop = depth === 0;
            return (
              <div
                key={i}
                inert={!isTop}
                aria-hidden={!isTop}
                className={`[grid-area:1/1] ${dx && isTop ? "" : "transition-[transform,opacity] duration-300 ease-smooth motion-reduce:transition-none"}`}
                style={{
                  zIndex: n - depth,
                  opacity: depth <= STACK_DEPTH ? 1 : 0,
                  transform: isTop
                    ? `translateX(${dx}px) rotate(${dx / 18}deg)`
                    : `translateY(${Math.min(depth, STACK_DEPTH) * STACK_STEP_PX}px) scale(${1 - Math.min(depth, STACK_DEPTH) * 0.05})`,
                  transformOrigin: "50% 100%",
                }}
              >
                <SlideCard s={s} active={isTop} hub={hub} doctors={doctors} />
              </div>
            );
          })}
        </div>
        <div>
          {/* The top card's text, for a desktop. The card's back is inert
              while it is shut, so a reader hears this once. Under the team
              card, the doctors by name: a click brings that doctor's card up. */}
          <div className="mb-8 max-[900px]:hidden">
            {shown.team ? (
              <div className="flex flex-wrap gap-2">
                {doctors.map((d, i) => (
                  <button
                    key={d.slug}
                    type="button"
                    onClick={() => setTop(i + 1)}
                    className={`press min-h-[44px] cursor-pointer rounded-full border border-teal/45 bg-white px-4 font-sans text-[15px] font-bold text-azure hover:border-teal ${focusRing}`}
                  >
                    {d.name}
                  </button>
                ))}
              </div>
            ) : (
              <Credentials d={shown.doctor} hub={hub} big />
            )}
          </div>
          <div className="mt-4 flex items-center justify-center gap-4 min-[901px]:mt-0 min-[901px]:justify-start">
            <button type="button" aria-label="Previous" onClick={() => move(-1)} className={step}>
              <span aria-hidden>←</span>
            </button>
            <span className="flex min-w-[56px] flex-col items-center gap-[6px]">
              {/* Read out on a change by hand, not on every auto step. */}
              <span aria-live={since === null ? "polite" : "off"} className="text-center font-sans text-[14px] font-bold text-azure">
                {top + 1} / {n}
              </span>
              {/* Fills over the wait for the next card while the deck moves by itself. */}
              <span aria-hidden className={`relative block h-1 w-12 overflow-hidden rounded-full ${since === null ? "bg-transparent" : "bg-azure/15"}`}>
                <ProgressFill since={since} className="bg-teal" />
              </span>
            </span>
            <button type="button" aria-label="Next" onClick={() => move(1)} className={step}>
              <span aria-hidden>→</span>
            </button>
          </div>
        </div>
      </div>
    </Band>
  );
}

/**
 * "Hear from our doctors" as one sideways row on a phone, where the current
 * design stacks three full cards. Three across from 821px, as before. The
 * same clips and the same modal as `VideoRow` (sections/InteractiveBands.tsx).
 */
export function VideoSwipe({ videos }: { videos: VideoTestimonial[] }) {
  const [open, setOpen] = useState<VideoTestimonial | null>(null);
  const shown = videos.slice(0, 3);
  return (
    <div className="mt-12 max-[600px]:mt-9">
      <h3 className={eyebrowCls}>Hear from our doctors</h3>
      <div className="-mx-6 mt-4 flex snap-x snap-mandatory scroll-px-6 gap-3 overflow-x-auto px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden min-[821px]:mx-0 min-[821px]:grid min-[821px]:grid-cols-3 min-[821px]:gap-6 min-[821px]:px-0">
        {shown.map((v) => (
          <button
            key={v.id}
            type="button"
            onClick={() => setOpen(v)}
            className={`group w-[74%] shrink-0 cursor-pointer snap-start overflow-hidden rounded-[16px] border border-card-border bg-white text-left shadow-card-sm min-[821px]:w-auto ${focusRing}`}
          >
            <span className="relative block aspect-video overflow-hidden bg-azure">
              {isInstagram(v) ? (
                <span className="flex h-full w-full items-center justify-center text-white" style={{ background: igGradient }}>
                  <InstagramGlyph size={36} />
                </span>
              ) : (
                <Image src={thumbSrc(v)} alt="" fill unoptimized className="object-cover" sizes="(max-width:820px) 74vw, 380px" />
              )}
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-lime text-azure shadow-float">
                  <PlayIcon size={20} />
                </span>
              </span>
            </span>
            <span className="block px-4 py-3 text-[14px] font-bold leading-[1.4] text-azure">{v.title}</span>
          </button>
        ))}
      </div>
      {open && <VideoModal video={open} onClose={() => setOpen(null)} />}
    </div>
  );
}
