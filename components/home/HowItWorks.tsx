import { steps } from "@/data/home";
import { PathIcon } from "@/components/icons";
import SectionHeading from "@/components/ui/SectionHeading";

export default function HowItWorks() {
  return (
    <section id="how" className="reveal-section bg-cream py-[88px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <SectionHeading
          eyebrow="Simple & Reassuring"
          title="Your Journey to Pain-Free Living"
          intro="Four clear steps - no confusion, no surprises, no surgery."
          maxWidth={660}
          className="mb-[52px]"
        />
        <div
          data-stagger
          className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
        >
          {steps.map((s) => (
            <div
              key={s.num}
              className="relative rounded-[18px] border border-card-border border-l-4 border-l-azure bg-white px-[26px] py-[30px] shadow-card-sm"
            >
              {/* Ghost step number. Lime rather than the old warm-border grey so
                  the section carries the brand accent the rest of the page uses;
                  it's decorative (aria-hidden), so the low contrast is the point. */}
              <div aria-hidden="true" className="absolute right-6 top-[22px] font-sans text-[38px] font-extrabold text-lime">
                {s.num}
              </div>
              {/* Lime tile with an azure glyph - white on lime is far too low
                  contrast to read at 26px, so the icon takes the brand blue. */}
              <div className="mb-[18px] flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-lime text-azure">
                <PathIcon path={s.icon} size={26} strokeWidth={1.9} />
              </div>
              <h3 className="text-[19px] font-bold text-azure">{s.title}</h3>
              <p className="mt-2 text-[15px] leading-[1.6] text-body">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
