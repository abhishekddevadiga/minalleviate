import Link from "next/link";
import PageShell from "@/components/page/PageShell";
import SectionHeading from "@/components/ui/SectionHeading";
import ConditionVideos from "@/components/condition/ConditionVideos";
import { Photo } from "@/components/ui/Photo";
import { pressArticles, pressVideos } from "@/data/media";
import { aboutRelated, ABOUT_HERO } from "@/data/aboutPage";
import { ArrowUpRight } from "@/components/icons";

/**
 * /media — press coverage, then the broadcast reel.
 *
 * This page migrated as an empty shell: `sections: []`, nothing but a hero.
 * Both of its blocks were widgets the text scrape couldn't see — a post grid
 * over a separate "article" post type, and a [wptube] playlist shortcode.
 *
 * The clippings are shown at their natural aspect rather than cropped to a
 * uniform card: they are photographs of newsprint and magazine spreads, and a
 * fixed 16:9 crop cut the headline off half of them.
 */
export default function MediaPage() {
  return (
    <PageShell
      slug="media"
      heroImage={ABOUT_HERO}
      name="Media"
      eyebrow="Media"
      title="A guide to effective pain management at our clinic"
      lead="Our specialists in the press and on air - explaining chronic pain, and what can be done about it without surgery."
      ctaHeading={<>Have a question for our <span className="text-lime">specialists</span>?</>}
      related={aboutRelated("media")}
      showReviews={false}
    >
      <section className="border-t border-card-border bg-white">
        <div className="mx-auto max-w-content px-6 py-[72px] max-[600px]:py-12">
          <SectionHeading
            eyebrow="Articles"
            title="Alleviate in print"
            intro="Pieces our doctors have written or been interviewed for."
            maxWidth={700}
          />
          <div className="mt-11 grid grid-cols-3 gap-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
            {pressArticles.map((a) => (
              <Link
                key={a.slug}
                href={`/blog/${a.slug}/`}
                className="group flex flex-col overflow-hidden rounded-[18px] border border-card-border bg-cream transition-colors hover:border-teal"
              >
                <Photo
                  src={a.heroImg}
                  alt={a.title}
                  label={a.category}
                  className="h-[230px] w-full bg-white"
                  imgClassName="object-top transition-transform duration-300 group-hover:scale-[1.03]"
                  sizes="(max-width: 900px) 100vw, 380px"
                />
                <div className="flex flex-1 flex-col p-5">
                  <div className="text-[12.5px] font-bold uppercase tracking-[1.5px] text-teal">
                    {a.date}
                  </div>
                  <h3 className="mt-2 flex-1 text-[16.5px] font-bold leading-[1.4] text-azure group-hover:text-teal">
                    {a.title}
                  </h3>
                  <span className="mt-4 inline-flex items-center gap-1 text-[14px] font-bold text-teal">
                    Read the article
                    <ArrowUpRight size={15} />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <ConditionVideos
        label="Press"
        videos={pressVideos}
        eyebrow="Video / Press"
        title={
          <>
            <span className="text-teal">On air</span>{" "}
            <span className="text-azure">and in conversation</span>
          </>
        }
        ariaLabel="Press and broadcast videos"
      />
    </PageShell>
  );
}
