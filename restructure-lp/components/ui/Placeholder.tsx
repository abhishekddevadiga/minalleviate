import type { ReactNode } from "react";

/**
 * A marker for material the client must still supply: a doctor's
 * registration number, a fee, a photo, approved text.
 *
 * WHY: a gap that is filled with a guess looks finished and can go live by
 * mistake. Never put an invented number, name, date or claim in place of one.
 * A search for "Placeholder" in the code finds every open gap.
 *
 * The page shows nothing for a gap, except where the caller sets `visible`.
 * Only the registration number does (components/doctor/Registration.tsx). On
 * 21 Oct 2026 the request was to keep that one yellow "REVIEW:" box on the
 * preview and to remove the others.
 *
 * Give the missing item as `label` or as children.
 */
export default function Placeholder({
  label,
  children,
  visible = false,
}: {
  label?: string;
  children?: ReactNode;
  visible?: boolean;
}) {
  if (!visible) return null;
  return (
    <span className="inline-block rounded-[6px] bg-yellow-300 px-[6px] py-[1px] font-sans text-[0.9em] font-semibold text-black">
      [REVIEW: {children ?? label}]
    </span>
  );
}
