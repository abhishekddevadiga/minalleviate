import Link from "next/link";
import { conditionCards } from "@/data/home";
import { BodyIcon } from "@/components/icons";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Conditions() {
  return (
    <section id="conditions" className="reveal-section bg-white py-[88px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <SectionHeading
          eyebrow="Conditions We Treat"
          title="Where Does It Hurt?"
          intro="Select your area of pain to see how we can help you find relief - without surgery."
          className="mb-[50px]"
        />
        <div
          data-stagger
          className="grid grid-cols-5 gap-[18px] max-[900px]:grid-cols-3 max-[600px]:grid-cols-2"
        >
          {conditionCards.map((c) => (
            <Link
              key={c.name}
              href={c.href}
              className="flex flex-col items-center gap-[14px] rounded-[16px] border border-card-border bg-white px-[18px] py-[26px] text-center transition-all duration-200 hover:-translate-y-[3px] hover:border-azure hover:shadow-card-hover"
            >
              {/* Disc grown 70 -> 84 with the figure, so the padding ratio
                  holds. bg-lime/55 over white resolves to #e6fdcd, which is
                  what BodyIcon's marker halo is matched to. */}
              <div className="flex h-[84px] w-[84px] items-center justify-center rounded-full bg-lime/55">
                <BodyIcon dot={c.dot} ring={c.ring} />
              </div>
              <div className="font-sans text-[15px] font-bold text-ink">{c.name}</div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
