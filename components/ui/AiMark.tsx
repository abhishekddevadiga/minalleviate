/**
 * The images the client made with AI, by path: the hero photos, the
 * condition cards, and the physiotherapy, nutrition and psychology cards.
 * Every other photo on the landing pages is from the clinic's own shoot
 * (/images/clinic/) or a real doctor, clinic, award or X-ray image. Checked by
 * eye on 29 Oct 2026. NMC clause 7.2 (6 Oct 2026) bans AI images in ads, so
 * each one carries a mark (asked for on 29 Oct 2026). A new AI image needs a
 * path here.
 */
const AI_IMAGE = /^\/images\/(?:lp-[a-z-]+\/|landing\/|conditions\/|cond-|hero-shoulder-v2-|pillar-(?:nutrition|physiotherapy-v2|psychology)\.)/;

export const isAiImage = (src: string) => AI_IMAGE.test(src);

/**
 * The small "AI" mark in the corner of an AI image. Put it in the image's
 * positioned box. Bottom left: on the landing hero the call button covers the
 * bottom right, and the treatment cards have an icon at the top right.
 * `place` moves it where something else covers that corner.
 */
export function AiMark({ place = "bottom-2 left-2" }: { place?: string }) {
  return (
    <span className={`pointer-events-none absolute ${place} z-[1] rounded-[4px] bg-black/50 px-[5px] py-[1px] text-[10px] font-semibold leading-[14px] tracking-[0.5px] text-white`}>
      AI<span className="sr-only">-generated image</span>
    </span>
  );
}
