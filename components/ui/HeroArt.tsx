import Image from "next/image";

/**
 * The artwork beside a migrated page's title, at the file's own dimensions.
 *
 * These are purpose-drawn anatomy illustrations and procedure diagrams, mostly
 * 334x426 and 340x457 portraits. They used to go in a fixed 420x300 frame under
 * object-cover, which cropped away 44% of the drawing — the part carrying the
 * meaning — and upscaled what was left by a quarter, on 41 of the 45
 * sub-condition pages and 34 of the treatment pages.
 *
 * Rendered with the real width and height instead: the column is sized by the
 * artwork rather than the artwork squeezed into the column, capped at 360px so a
 * large file cannot crowd out the copy, and next/image still reserves the right
 * space so nothing shifts on load.
 *
 * The caller decides whether there is a column at all — a page with no artwork
 * runs its title full width rather than leaving the frame empty.
 */
export default function HeroArt({
  src,
  alt,
  width,
  height,
  max = 360,
}: {
  src: string;
  alt: string;
  width: number;
  height: number;
  max?: number;
}) {
  return (
    <div
      className="overflow-hidden rounded-[18px] max-[900px]:mx-auto"
      style={{ width: Math.min(width, max) }}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes={`(max-width: 900px) 100vw, ${max}px`}
        className="h-auto w-full"
        priority
      />
    </div>
  );
}
