"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { useVariant } from "../VariantContext";

/** How long one slide shows before the next, by LP-VARIANTS-PLAN.md round 2. */
export const AUTOPLAY_MS = 4500;
/** How long after the last touch, hover or focus the carousel starts again. */
export const RESUME_MS = 6000;
/** The share of the carousel that must be on the screen for it to move. */
const ON_SCREEN = 0.5;

/**
 * Whether a carousel may move by itself right now: `motion` is on (the
 * default), half of `root` is on the screen, the tab is in front, the visitor
 * has not asked for less motion, and nobody is touching, hovering or focusing
 * it. A hold ends 6 s after the last of them lets go.
 *
 * It only says yes or no. <ProgressFill> is the clock: it fills the active
 * dot over 4.5 s and moves the carousel on when it is full, so the dot a
 * reader sees and the change it announces can never drift apart, and a pause
 * keeps the fill where it was.
 *
 * Not for "Your first visit": the client turned down a timer there.
 */
export function useAutoplay(root: RefObject<HTMLElement | null>) {
  const on = useVariant("motion") === "auto";
  const [seen, setSeen] = useState(false);
  const [held, setHeld] = useState(false);
  const [front, setFront] = useState(true);
  // True until mount: the server, and a reader who asked for less motion, get a still carousel.
  const [reduced, setReduced] = useState(true);

  useEffect(() => {
    const el = root.current;
    if (!el) return;
    setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches);
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: ON_SCREEN });
    io.observe(el);

    // Each kind of hold lets go on its own: a finger lifted while the focus
    // stays inside still holds.
    const holds = new Set<string>();
    let resume: number | undefined;
    const hold = (why: string) => () => {
      holds.add(why);
      window.clearTimeout(resume);
      setHeld(true);
    };
    const release = (why: string) => () => {
      if (!holds.delete(why) || holds.size) return;
      window.clearTimeout(resume);
      resume = window.setTimeout(() => setHeld(false), RESUME_MS);
    };
    const pairs: [string, () => void][] = [
      ["pointerdown", hold("touch")],
      ["pointerup", release("touch")],
      ["pointercancel", release("touch")],
      ["focusout", release("focus")],
    ];
    // Keyboard focus only. A tap on a dot focuses it too, on Android, and the
    // focus stays after the finger lifts: that held the carousel for good.
    const focus = (e: FocusEvent) => (e.target as Element).matches(":focus-visible") && hold("focus")();
    // A mouse over it is a hold too; a finger's pointerenter is not, it is a tap.
    const enter = (e: PointerEvent) => e.pointerType === "mouse" && hold("hover")();
    const leave = (e: PointerEvent) => e.pointerType === "mouse" && release("hover")();
    pairs.forEach(([ev, fn]) => el.addEventListener(ev, fn, { passive: true }));
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("focusin", focus);
    const vis = () => setFront(!document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      window.clearTimeout(resume);
      pairs.forEach(([ev, fn]) => el.removeEventListener(ev, fn));
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("focusin", focus);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [root]);

  return { motion: on && !reduced, running: on && !reduced && seen && front && !held };
}

/**
 * The fill of the active dot, and the carousel's clock: it grows over
 * AUTOPLAY_MS while `running`, stops where it is while not, and calls
 * `onDone` when full. Give it `key={active}` so each slide starts empty.
 * Web Animations rather than a CSS keyframe: the shared stylesheet stays as it is.
 */
export function ProgressFill({ running, onDone, className }: { running: boolean; onDone: () => void; className: string }) {
  const el = useRef<HTMLSpanElement>(null);
  const anim = useRef<Animation | null>(null);
  const done = useRef(onDone);
  useEffect(() => {
    done.current = onDone;
  });
  useEffect(() => {
    const a = el.current?.animate([{ transform: "scaleX(0)" }, { transform: "scaleX(1)" }], {
      duration: AUTOPLAY_MS,
      fill: "forwards",
    });
    if (!a) return;
    a.pause();
    a.onfinish = () => done.current();
    anim.current = a;
    return () => a.cancel();
  }, []);
  useEffect(() => {
    if (running) anim.current?.play();
    else anim.current?.pause();
  }, [running]);
  return <span ref={el} aria-hidden className={`block origin-left scale-x-0 ${className}`} />;
}
