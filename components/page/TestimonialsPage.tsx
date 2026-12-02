import PageShell from "@/components/page/PageShell";
import SectionHeading from "@/components/ui/SectionHeading";
import ConditionVideos from "@/components/condition/ConditionVideos";
import TestimonialFilter from "@/components/page/TestimonialFilter";
import { testimonialVideos } from "@/data/testimonials";
import { aboutRelated, ABOUT_HERO } from "@/data/aboutPage";

/**
 * /testimonials — the quote wall, its condition filter, and the video reel.
 *
 * The migration kept the 22 quotes but rendered each patient's name as a
 * section heading with their review as body copy, which read as if the clinic
 * were writing about them. Names are back where they belong, on the card, and
 * the four condition tabs the live page has are back with them.
 */
export default function TestimonialsPage() {
  return (
    <PageShell
      slug="testimonials"
      heroImage={ABOUT_HERO}
      name="Testimonials"
      eyebrow="Testimonials"
      title="Finding relief with us"
      lead={
        <>
          Real reviews from patients treated across our five Bangalore clinics - in their own
          words, <span className="font-semibold text-lime">unedited</span>.
        </>
      }
      ctaHeading={<>Start your own <span className="text-lime">recovery story</span></>}
      related={aboutRelated("testimonials")}
      showReviews={false}
    >
      <section className="border-t border-card-border bg-cream">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow="Words From Our Patients"
            title="What people say after treatment"
            maxWidth={720}
            className="mb-10"
          />
          <TestimonialFilter />
        </div>
      </section>

      <ConditionVideos
        label="Patient"
        videos={testimonialVideos}
        eyebrow="Video Spotlight"
        title={
          <>
            <span className="text-teal">Hear it</span>{" "}
            <span className="text-azure">from our patients</span>
          </>
        }
        ariaLabel="Patient video testimonials"
      />
    </PageShell>
  );
}
