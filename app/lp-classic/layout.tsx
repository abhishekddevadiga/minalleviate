import { sora } from "@/lib/fonts";

/**
 * Wrapper for the replicated campaign landing pages.
 *
 * Its only job is to mount Sora's CSS variable for this route subtree — the
 * pages are typeset in it, and the rest of the site is not, so loading it
 * globally would cost every other page a font it never uses.
 */
export default function ClassicLandingLayout({ children }: { children: React.ReactNode }) {
  return <div className={sora.variable}>{children}</div>;
}
