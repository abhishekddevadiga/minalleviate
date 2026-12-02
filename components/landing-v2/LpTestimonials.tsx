import { StarIcon } from "@/components/icons";
import type { PageReview } from "@/lib/pageReviews";
import type { VideoTestimonial } from "@/data/conditionPages";
import { VideoRow } from "@/restructure-lp/components/sections/InteractiveBands";

/** Review gold, as components/ui/Stars. Written here to keep this file free of client imports. */
const GOLD = "#f5b731";

/**
 * The testimonial band on a landing page: up to three ad-safe reviews from the
 * master sheet (lib/pageReviews.ts picks them on the server).
 *
 * Both landing templates draw it, the plain v2 body and the restructure copy,
 * so it takes only plain props. Patient videos, when the page has ad-safe
 * ones (lib/pageReviews.ts lpPatientVideos), sit in a row under the reviews.
 * It renders nothing without reviews, which is how the two campaign pages whose ads are running keep the
 * page they were approved on.
 *
 * Added at the client's request of 21 Nov 2026. The NMC note of 13 Oct 2026
 * had taken patient reviews off these pages; tests/lp-pages.spec.ts holds the
 * rest of that note, and tests/meeting-nov21.spec.ts holds this band.
 */
export default function LpTestimonials({ reviews, videos }: { reviews?: PageReview[]; videos?: VideoTestimonial[] }) {
  if (!reviews?.length) return null;
  return (
    <section data-testid="lp-testimonials" className="reveal-section border-t border-card-border bg-cream py-14 max-[600px]:py-10">
      <div className="mx-auto max-w-content px-6">
        <h2 className="text-center font-display text-[36px] font-light leading-[1.15] tracking-[-.4px] text-azure max-[900px]:text-[32px] max-[600px]:text-[27px]">
          What our patients say
        </h2>
        <ul className="mt-10 grid grid-cols-3 gap-5 max-[900px]:grid-cols-1 max-[600px]:mt-8">
          {reviews.map((r) => (
            <li key={`${r.name}-${r.text.slice(0, 24)}`} className="flex">
              <figure className="flex w-full flex-col rounded-[16px] border border-card-border bg-white p-6 shadow-card-sm">
                <div className="flex gap-[2px]" role="img" aria-label="5 out of 5 stars">
                  {[0, 1, 2, 3, 4].map((k) => (
                    <StarIcon key={k} size={16} color={GOLD} />
                  ))}
                </div>
                <blockquote className="mt-4 flex-1 text-[15.5px] leading-[1.65] text-body">&ldquo;{r.text}&rdquo;</blockquote>
                <figcaption className="mt-5 text-[15px] font-bold text-azure">{r.name}</figcaption>
              </figure>
            </li>
          ))}
        </ul>
        {videos?.length ? (
          <div className="mt-10 max-[600px]:mt-8">
            <VideoRow label="" videos={videos} center />
          </div>
        ) : null}
      </div>
    </section>
  );
}
