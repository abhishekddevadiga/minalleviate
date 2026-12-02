import type { Location } from "@/data/locations";
import { whyChoose, journeySteps } from "@/data/locationContent";
import SectionHeading from "@/components/ui/SectionHeading";
import { PathIcon } from "@/components/icons";

/**
 * Why this branch, then what a course of treatment actually looks like — the
 * same two beats the condition pages use (differentiator cards, then the
 * numbered "Our Process" list).
 */
export default function BranchJourney({ location }: { location: Location }) {
  const reasons = whyChoose(location);

  return (
    <>
      <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
        <div className="mx-auto max-w-content px-6">
          <SectionHeading
            eyebrow={`Why ${location.name} chooses Alleviate`}
            title={`Why Choose Alleviate Pain Clinic in ${location.name}?`}
            maxWidth={720}
            className="mb-[46px]"
          />
          <div
            data-stagger
            className="grid grid-cols-3 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1"
          >
            {reasons.map((r) => (
              <div
                key={r.title}
                className="rounded-[18px] border border-card-border p-7 text-center shadow-card-sm"
              >
                <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-[14px] bg-lime/60 text-azure">
                  <PathIcon path={r.icon} size={24} strokeWidth={1.9} />
                </div>
                <h3 className="text-[17.5px] font-bold text-azure">{r.title}</h3>
                <p className="mt-2 text-[14.5px] leading-[1.6] text-body">{r.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
        <div className="mx-auto max-w-[1000px] px-6">
          <div className="mx-auto mb-[46px] max-w-[640px] text-center">
            <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
              How it works
            </div>
            <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
              From Diagnosis to Recovery
            </h2>
          </div>
          <div className="flex flex-col">
            {journeySteps.map((s) => (
              <div key={s.num} className="flex items-start gap-6 border-b border-[#ebe8de] py-[22px]">
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-[14px] bg-lime font-sans text-[20px] font-extrabold text-azure">
                  {s.num}
                </div>
                <div>
                  <h3 className="text-[20px] font-bold text-azure">{s.title}</h3>
                  <p className="mt-[6px] text-[16px] leading-[1.65] text-body">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
