"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Calls `fn` once, the first time `el` is properly on screen. */
function onceInView(el: Element, fn: () => void, threshold = 0.3, rootMargin = "0px") {
  const io = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      fn();
    },
    { threshold, rootMargin },
  );
  io.observe(el);
  return () => io.disconnect();
}

/*
 * Row styles live on the container, not exported for each row: the page is a
 * server component, and a string imported from this client module reaches it
 * as a client reference, not the classes. The rows never animated.
 * Duration sits on the "shown" variant, so hiding at mount is instant.
 */
const rowClasses =
  "[&>*]:data-[state=hidden]:translate-y-3 [&>*]:data-[state=hidden]:opacity-0 [&>*]:data-[state=shown]:transition-[opacity,transform] [&>*]:data-[state=shown]:duration-500 [&>*]:data-[state=shown]:ease-out";

/**
 * A container whose children show one after another when it scrolls into
 * view. Each child sets its own `transitionDelay` (~140ms apart). Rows are
 * visible in the server HTML: they are only hidden once this has mounted, and
 * never for reduced motion.
 */
export function RevealRows({
  children,
  className = "",
  as: Tag = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "dl";
}) {
  const ref = useRef<HTMLElement>(null);
  const [state, setState] = useState<"idle" | "hidden" | "shown">("idle");

  useEffect(() => {
    const el = ref.current;
    if (!el || reduced()) return;
    setState("hidden");
    // Wait until the rows are well up the screen: fired at the first sliver,
    // the sequence ran under the section's own 0.7s fade and was never seen.
    return onceInView(el, () => setState("shown"), 0.35, "0px 0px -20% 0px");
  }, []);

  return (
    <Tag
      ref={ref as React.RefObject<never>}
      data-state={state}
      className={`${rowClasses} ${className}`}
    >
      {children}
    </Tag>
  );
}
