import { StarIcon } from "@/components/icons";

/** Google-style review gold. */
export const STAR_GOLD = "#f5b731";

/**
 * Five stars. Pass `value` to show a partial rating (e.g. 4.8 renders four
 * full stars plus 80% of the fifth) — the filled row is layered over a dim
 * track row and clipped to the score. Without `value` it renders five solid
 * stars, which is what the existing callers expect.
 */
export default function Stars({
  size = 18,
  color = "#d2fba4",
  value,
  trackColor = "rgba(255,255,255,.26)",
}: {
  size?: number;
  color?: string;
  value?: number;
  trackColor?: string;
}) {
  const row = (fill: string) => (
    <div className="flex w-max gap-[2px]">
      {[0, 1, 2, 3, 4].map((k) => (
        <StarIcon key={k} size={size} color={fill} />
      ))}
    </div>
  );

  if (value == null) {
    return (
      <div className="flex gap-[2px]" role="img" aria-label="5 out of 5 stars">
        {[0, 1, 2, 3, 4].map((k) => (
          <StarIcon key={k} size={size} color={color} />
        ))}
      </div>
    );
  }

  const pct = Math.min(Math.max(value / 5, 0), 1) * 100;

  return (
    <div
      className="relative inline-flex"
      role="img"
      aria-label={`${value} out of 5 stars`}
    >
      {row(trackColor)}
      <div
        className="absolute inset-y-0 left-0 overflow-hidden"
        style={{ width: `${pct}%` }}
        aria-hidden
      >
        {row(color)}
      </div>
    </div>
  );
}
