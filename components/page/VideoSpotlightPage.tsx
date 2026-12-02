import PageShell from "@/components/page/PageShell";
import ConditionVideos from "@/components/condition/ConditionVideos";
import { latestVideos, spotlightTestimonials, youtubeChannel } from "@/data/videoSpotlight";
import { aboutRelated, ABOUT_HERO } from "@/data/aboutPage";
import { ArrowUpRight } from "@/components/icons";

/** "View more videos", as the live page calls it — under each reel. */
function ChannelLink() {
  return (
    <div className="mx-auto -mt-6 max-w-wide px-6 pb-[88px] text-center max-[600px]:pb-[58px]">
      <a
        href={youtubeChannel}
        target="_blank"
        rel="noopener noreferrer"
        className="press inline-flex items-center gap-2 rounded-full border border-card-border bg-white px-7 py-[13px] font-sans text-[15px] font-bold text-azure transition-colors hover:border-teal hover:text-teal"
      >
        View more videos
        <ArrowUpRight size={16} />
      </a>
    </div>
  );
}

/**
 * /video-spotlight — the two reels the live page carries.
 *
 * It migrated with one paragraph and not a single video, because the clips were
 * Elementor video widgets rather than text. Both reels are back, playing in the
 * on-site modal instead of sending people to YouTube mid-visit; the channel
 * link under each reel is the one deliberate way off the page, as before.
 */
export default function VideoSpotlightPage() {
  return (
    <PageShell
      slug="video-spotlight"
      heroImage={ABOUT_HERO}
      name="Video Spotlight"
      eyebrow="Video Spotlight"
      title="Explore our latest YouTube content"
      lead="Catch up on our newest videos - treatments, conditions and real patient experiences, made to help you understand your pain and what to do about it."
      ctaHeading={<>Rather talk it through <span className="text-lime">in person</span>?</>}
      related={aboutRelated("video-spotlight")}
      showReviews={false}
    >
      <div className="border-t border-card-border">
        <ConditionVideos
          label="Latest"
          videos={latestVideos}
          eyebrow="Insights, Tips and Inspiration"
          title={
            <>
              <span className="text-teal">Latest</span>{" "}
              <span className="text-azure">videos</span>
            </>
          }
          ariaLabel="Latest videos"
        />
        <ChannelLink />
      </div>

      <div className="border-t border-card-border bg-white">
        <ConditionVideos
          label="Patient"
          videos={spotlightTestimonials}
          tone="white"
          eyebrow="In Their Own Words"
          title={
            <>
              <span className="text-teal">Patient</span>{" "}
              <span className="text-azure">testimonials</span>
            </>
          }
          ariaLabel="Patient video testimonials"
        />
        <ChannelLink />
      </div>
    </PageShell>
  );
}
