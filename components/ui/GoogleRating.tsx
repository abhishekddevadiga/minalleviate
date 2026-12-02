import Stars, { STAR_GOLD } from "@/components/ui/Stars";
import type { DisplayRating } from "@/data/conversion";

/**
 * The Google-rating block: score, partial-fill gold stars, and a line saying
 * what the number covers — over a real link to the listing it came from.
 *
 * Written once here because it now appears in two places that must not drift:
 * the blog sidebar (where it started) and the "Visit us" card on every branch
 * and clinic page. The branch pages pass a per-branch `DisplayRating`, so
 * Whitefield shows Whitefield's score rather than the site-wide average.
 *
 * `variant`:
 *   "card"   — standalone, bordered. The blog sidebar rail.
 *   "inline" — no chrome, divider on top. For nesting inside an existing card,
 *              where a second border would read as a box in a box.
 */
export default function GoogleRating({
  rating,
  href,
  variant = "card",
  className = "",
}: {
  rating: DisplayRating;
  /** The clinic's Google listing — where the score is verifiable. */
  href: string;
  variant?: "card" | "inline";
  className?: string;
}) {
  const chrome =
    variant === "card"
      ? "rounded-[14px] border border-card-border bg-white p-5 transition-shadow hover:shadow-card-sm"
      : "mt-4 block border-t border-card-border pt-4";

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`h-fit shrink-0 ${chrome} ${className}`}
    >
      <div className="text-[12px] font-bold uppercase tracking-wide text-teal">Google reviews</div>
      <div className="mt-3 flex items-center gap-2">
        <span className="text-[22px] font-extrabold leading-none text-azure">{rating.score}</span>
        {/* Gold, not the site lime: pale green stars on white read as disabled
            rather than earned. Track colour matches the cream surface. */}
        <Stars size={15} value={rating.scoreValue} color={STAR_GOLD} trackColor="#e3e0d5" />
      </div>
      <p className="mt-2 text-[12.5px] leading-[1.5] text-muted">{rating.blurb}</p>
    </a>
  );
}
