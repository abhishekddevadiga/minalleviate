import Carousel from "@/components/ui/Carousel";
import { Photo } from "@/components/ui/Photo";
import { branchGallery, galleryAlt, branchImages, photoAlt } from "@/data/branchImages";

/** Used when a branch has no shoot, so the heading can't claim these are it. */
const GENERIC_HEADING = "A look around the clinic";

/**
 * "A look around the clinic" — this branch's own photography.
 *
 * Lifted out of BranchVisit so the twenty condition×branch clinic pages can
 * show it too. Before this, those pages carried branch photos in exactly three
 * slots (hero, mobile hero, consult) and nothing else: someone landing on
 * /whitefield/knee-pain-clinic saw one photo of Whitefield and then a page of
 * condition artwork, while /whitefield itself had the full gallery.
 *
 * Branches with no shoot of their own fall back to the shared stock set, and
 * `galleryAlt` keeps the alt text from claiming those are that branch.
 *
 * `heading` differs by page type: the branch page has already introduced the
 * branch by name, the clinic page has not. A branch-naming heading is ignored
 * when that branch is on stock photos — "Inside our Indiranagar clinic" over
 * eight generic interiors is a claim the pictures don't support, and the alt
 * text alone isn't enough to undo it.
 */
export default function BranchGallery({
  slug,
  name,
  heading = GENERIC_HEADING,
}: {
  slug: string;
  name: string;
  heading?: string;
}) {
  const ownPhotos = Boolean(branchImages(slug));
  const title = ownPhotos ? heading : GENERIC_HEADING;

  return (
    <section className="reveal-section relative overflow-hidden bg-azure py-[84px] text-white max-[600px]:py-[58px]">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(800px 400px at 50% 0%, rgba(58,129,145,.22), transparent 60%)" }}
      />
      <div className="relative mx-auto max-w-wide px-6">
        <div className="mb-[44px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-mint">
            Inside Alleviate
          </div>
          <h2 className="mt-3 text-[36px] font-light tracking-[-.2px] max-[600px]:text-[27px]">{title}</h2>
        </div>
        <Carousel
          step={404}
          visible={3}
          gap={24}
          variant="dark"
          arrowSize={50}
          arrowInset={14}
          arrowTop="50%"
          ariaLabel="Clinic gallery"
        >
          {branchGallery(slug).map((srcPath) => (
            <Photo
              key={srcPath}
              src={srcPath}
              alt={photoAlt(slug, srcPath, galleryAlt(slug, name))}
              className="h-[270px] w-[380px] flex-[0_0_380px] rounded-[16px] max-[600px]:w-[300px] max-[600px]:flex-[0_0_300px]"
              sizes="380px"
            />
          ))}
        </Carousel>
      </div>
    </section>
  );
}
