import Image from "next/image";
import type { CSSProperties } from "react";
import { AiMark, isAiImage } from "@/components/ui/AiMark";

/**
 * Neutral placeholder shown where the client's real photography will drop in.
 * A soft mint→cream gradient with a faint label keeps layout intact.
 */
export function ImagePlaceholder({
  label,
  className = "",
  style,
}: {
  label?: string;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      role="img"
      aria-label={label ? `${label} (placeholder)` : "Image placeholder"}
      className={`flex items-center justify-center overflow-hidden ${className}`}
      style={{
        background:
          "linear-gradient(135deg, #e3eeea 0%, #f2efe8 55%, #e9efe9 100%)",
        ...style,
      }}
    >
      {label && (
        <span className="px-4 text-center text-[12px] font-medium uppercase tracking-[1.5px] text-[#9db3ac]">
          {label}
        </span>
      )}
    </div>
  );
}

/**
 * Renders optimized imagery via next/image (`fill`, object-cover) inside a
 * sized box, otherwise a placeholder. The passed className/style define the
 * box dimensions and radius; the wrapper is made a positioned containing block.
 */
export function Photo({
  src,
  alt,
  label,
  className = "",
  imgClassName = "",
  style,
  sizes = "(max-width: 900px) 100vw, 33vw",
  priority = false,
  quality,
}: {
  src?: string;
  alt: string;
  label?: string;
  className?: string;
  /** Extra classes on the <img> itself — e.g. object-position for focal crop. */
  imgClassName?: string;
  style?: CSSProperties;
  sizes?: string;
  priority?: boolean;
  quality?: number;
}) {
  if (!src) {
    return <ImagePlaceholder label={label ?? alt} className={className} style={style} />;
  }
  // object-cover is the default, not a decree. Emitting it unconditionally and
  // appending the caller's classes after looked like an override but was not:
  // both are object-fit utilities of equal specificity, so the winner is
  // whichever Tailwind writes later in the stylesheet, and that is object-cover.
  // A caller asking for object-contain silently got a crop — which is how the
  // affiliates logo ended up cropped inside a 200px band for months.
  const fit = /(?:^|\s)object-(?:contain|cover|fill|none|scale-down)(?:\s|$)/.test(imgClassName)
    ? ""
    : "object-cover";
  return (
    <div className={`relative overflow-hidden ${className}`} style={style}>
      <Image src={src} alt={alt} fill sizes={sizes} className={`${fit} ${imgClassName}`.trim()} priority={priority} quality={quality} />
      {isAiImage(src) && <AiMark />}
    </div>
  );
}
