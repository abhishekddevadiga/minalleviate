import { treatmentCards } from "@/data/home";
import { PathIcon } from "@/components/icons";
import { Photo } from "@/components/ui/Photo";
import SectionHeading from "@/components/ui/SectionHeading";

export default function Treatments() {
  return (
    <section id="treatments" className="reveal-section bg-white py-[88px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <SectionHeading
          eyebrow="Regenerative Treatments"
          title="Discover the Future of Healing"
          intro="Harness your body's own repair mechanisms to relieve pain, promote healing, and deliver lasting relief."
          className="mb-[52px]"
        />
        <div
          data-stagger
          className="grid grid-cols-3 gap-[26px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
        >
          {treatmentCards.map((t) => (
            <div
              key={t.title}
              className="hover-lift overflow-hidden rounded-[20px] border border-card-border bg-white shadow-card"
            >
              <Photo src={t.img} alt={`${t.title} treatment`} label={`${t.title} photo`} className="w-full" style={{ height: 190 }} sizes="(max-width: 900px) 100vw, 33vw" />
              <div className="p-[26px]">
                <div className="mb-4 flex h-[46px] w-[46px] items-center justify-center rounded-[12px] bg-azure text-white">
                  <PathIcon path={t.icon} size={24} strokeWidth={2} />
                </div>
                <h3 className="text-[21px] font-bold text-azure">{t.title}</h3>
                <p className="mt-[9px] text-[15px] leading-[1.6] text-body">{t.body}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
