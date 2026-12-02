import { treatmentSteps, type TreatmentStep } from "@/data/conversionContent";
import { PathIcon } from "@/components/icons";

/**
 * "What the treatment is, in 3 short steps with visuals" (Playbook §2.2 #3) —
 * kills fear of the unknown.
 */
export default function TreatmentSteps({ steps }: { steps?: TreatmentStep[] }) {
  const items = steps ?? treatmentSteps;
  return (
    <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <div className="mx-auto mb-[52px] max-w-[680px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            Simple, Proven, Non-Surgical
          </div>
          <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
            How Non-Surgical Treatment Works
          </h2>
        </div>

        <div data-stagger className="grid grid-cols-3 gap-[26px] max-[900px]:grid-cols-1">
          {items.map((s) => (
            <div
              key={s.n}
              className="relative rounded-[20px] border border-card-border bg-cream px-7 py-8 shadow-card-sm"
            >
              <div className="absolute right-6 top-6 font-display text-[40px] font-medium leading-none text-card-border">
                {s.n}
              </div>
              <div className="mb-[18px] flex h-[52px] w-[52px] items-center justify-center rounded-[14px] bg-azure text-white">
                <PathIcon path={s.icon} size={26} strokeWidth={2} />
              </div>
              <h3 className="text-[20px] font-bold text-azure">{s.title}</h3>
              <p className="mt-2 text-[15.5px] leading-[1.6] text-body">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
