"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Progressive-enhancement scroll reveal, mirroring the design handoff:
 * sections fade + rise as they enter the viewport, grid children stagger in
 * (~.09s step). Respects prefers-reduced-motion and force-reveals everything
 * after a 4s safety timeout so content can never get stuck hidden.
 *
 * Lives in the persistent root layout, so it must re-scan on every route
 * change: App Router navigations (and browser Back/Forward) swap the page
 * subtree without remounting this component. Keying the effect to `pathname`
 * re-observes the new page's `.reveal-section`s — otherwise they stay stuck
 * at opacity:0 and the page looks blank after navigating.
 */
export default function ScrollAnimations() {
  const pathname = usePathname();

  useEffect(() => {
    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Tells the boot script in the root layout to stop counting down: the
    // reveal is in hand, so it must not un-arm the animation out from under us.
    window.__revealBooted = true;

    const sections = Array.from(
      document.querySelectorAll<HTMLElement>(".reveal-section")
    );
    if (!sections.length) return;

    // Boot took longer than the layout's grace period, so everything is already
    // on screen. Revealing is a no-op and the stagger below would visibly hide
    // content the visitor is looking at just to fade it back in.
    const armed = document.documentElement.getAttribute("data-reveal") === "on";
    if (reduce || !armed) {
      sections.forEach((s) => s.classList.add("is-visible"));
      return;
    }

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (!en.isIntersecting) return;
          const el = en.target as HTMLElement;
          el.classList.add("is-visible");
          io.unobserve(el);

          const kids = Array.from(
            el.querySelectorAll<HTMLElement>("[data-stagger] > *")
          );
          kids.forEach((k, i) => {
            k.style.opacity = "0";
            k.style.transform = "translateY(28px) scale(.97)";
            const d = (i % 12) * 0.09;
            k.style.transition =
              `opacity .55s ease ${d}s, transform .6s cubic-bezier(.22,.61,.36,1) ${d}s`;
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                k.style.opacity = "1";
                k.style.transform = "none";
              })
            );
          });
        });
      },
      { threshold: 0.1 }
    );

    sections.forEach((s) => io.observe(s));

    const safety = window.setTimeout(() => {
      sections.forEach((s) => s.classList.add("is-visible"));
      document
        .querySelectorAll<HTMLElement>("[data-stagger] > *")
        .forEach((k) => {
          k.style.opacity = "1";
          k.style.transform = "none";
        });
    }, 4000);

    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, [pathname]);

  return null;
}
