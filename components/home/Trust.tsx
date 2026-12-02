import { trustCards } from "@/data/home";
import { Photo } from "@/components/ui/Photo";

export default function Trust() {
  return (
    <section id="trust" className="reveal-section bg-white py-[88px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <div className="mx-auto mb-12 max-w-[640px] text-center">
          <div className="font-sans text-[13px] font-medium uppercase tracking-[2.5px] text-teal">
            Why Choose Us
          </div>
          <h2 className="mt-3 text-[44px] font-light leading-[1.05] tracking-[-.2px] text-azure max-[600px]:text-[29px]">
            Why Patients <span className="font-display italic text-teal">Trust Us</span>
          </h2>
          <p className="mt-[14px] text-[16.5px] leading-[1.6] text-body">
            Expert specialists, modern techniques, and care built entirely around avoiding surgery.
          </p>
        </div>

        <div
          data-stagger
          className="grid grid-cols-3 gap-[26px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
        >
          {trustCards.map((t) => (
            <div key={t.title}>
              <div className="overflow-hidden rounded-[18px]">
                <Photo src={t.img} alt={t.title} label={`${t.title} photo`} className="w-full" style={{ height: 280 }} />
              </div>
              <h3 className="mt-5 font-display text-[24px] font-medium text-azure">{t.title}</h3>
              <p className="mt-2 text-[15.5px] leading-[1.6] text-body">{t.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
