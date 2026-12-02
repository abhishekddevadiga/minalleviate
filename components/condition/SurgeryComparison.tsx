import { comparisonRows } from "@/data/conversionContent";
import { CheckIcon } from "@/components/icons";

function XIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/**
 * "Why non-surgical" comparison vs surgery (Playbook §2.2 #4) — reframes the
 * decision against the alternative the patient dreads.
 */
export default function SurgeryComparison() {
  return (
    <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-[1000px] px-6">
        <div className="mx-auto mb-[46px] max-w-[680px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            Why Non-Surgical
          </div>
          <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
            Non-Surgical Care vs Surgery
          </h2>
        </div>

        <div className="grid grid-cols-2 gap-6 max-[600px]:grid-cols-1">
          {/* Alleviate — non-surgical */}
          <div className="overflow-hidden rounded-[20px] border-2 border-teal bg-white shadow-card">
            <div className="bg-azure px-7 py-5 text-white">
              <div className="text-[13px] font-bold uppercase tracking-[1.5px] text-lime">Alleviate</div>
              <div className="text-[20px] font-bold">Non-Surgical Care</div>
            </div>
            <div className="flex flex-col divide-y divide-[#ebe8de]">
              {comparisonRows.map((r) => (
                <div key={r.label} className="flex items-center gap-3 px-7 py-[14px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-mint text-teal">
                    <CheckIcon size={15} />
                  </span>
                  <span className="text-[15px] text-[#37474f]">
                    <span className="font-semibold text-azure">{r.label}:</span> {r.nonSurgical}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Traditional surgery */}
          <div className="overflow-hidden rounded-[20px] border border-card-border bg-white">
            <div className="bg-[#6b7378] px-7 py-5 text-white">
              <div className="text-[13px] font-bold uppercase tracking-[1.5px] text-white/70">Traditional</div>
              <div className="text-[20px] font-bold">Surgery</div>
            </div>
            <div className="flex flex-col divide-y divide-[#ebe8de]">
              {comparisonRows.map((r) => (
                <div key={r.label} className="flex items-center gap-3 px-7 py-[14px]">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#f0ece2] text-[#b0433a]">
                    <XIcon size={14} />
                  </span>
                  <span className="text-[15px] text-muted">
                    <span className="font-semibold text-[#5c6b70]">{r.label}:</span> {r.surgery}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-[14px] text-muted">
          Suitability depends on your diagnosis. Your specialist will advise the safest effective option for you.
        </p>
      </div>
    </section>
  );
}
