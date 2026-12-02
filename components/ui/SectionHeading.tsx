import type { ReactNode } from "react";

/**
 * Centered eyebrow + h2 + optional intro used across most light sections.
 */
export default function SectionHeading({
  eyebrow,
  eyebrowWeight = 700,
  title,
  intro,
  maxWidth = 640,
  className = "",
}: {
  eyebrow?: string;
  eyebrowWeight?: number;
  title: ReactNode;
  intro?: ReactNode;
  maxWidth?: number;
  className?: string;
}) {
  return (
    <div className={`mx-auto text-center ${className}`} style={{ maxWidth }}>
      {eyebrow && (
        <div
          className="font-sans uppercase text-teal text-[13px] tracking-[2.5px]"
          style={{ fontWeight: eyebrowWeight }}
        >
          {eyebrow}
        </div>
      )}
      <h2 className="mt-3 text-[40px] font-extrabold tracking-[-1px] text-azure max-[600px]:text-[29px]">
        {title}
      </h2>
      {intro && (
        <p className="mt-[14px] text-[17px] leading-[1.6] text-body">{intro}</p>
      )}
    </div>
  );
}
