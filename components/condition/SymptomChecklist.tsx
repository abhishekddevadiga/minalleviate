import { CheckIcon } from "@/components/icons";
import LaneLink from "@/components/ui/LaneLink";
import BookingModal from "@/components/ui/BookingModal";

/**
 * Self-qualification section — "Do these sound familiar?" (Playbook §2.2 #2).
 * Makes the visitor feel seen and routes them straight to booking.
 */
export default function SymptomChecklist({
  label,
  symptoms,
  bookHref,
  page,
  landing = false,
  concernDefault = "",
}: {
  label: string;
  symptoms: string[];
  bookHref: string;
  page: string;
  landing?: boolean;
  concernDefault?: string;
}) {
  const bookClass =
    "press inline-block cursor-pointer rounded-[11px] border-0 bg-lime px-8 py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover";
  return (
    <section className="reveal-section bg-cream py-[84px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-[980px] px-6">
        <div className="mx-auto mb-10 max-w-[680px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            Do These Sound Familiar?
          </div>
          <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
            Common {label} Pain Symptoms
          </h2>
          <p className="mt-[14px] text-[16.5px] leading-[1.6] text-body">
            If you recognise any of these, you&apos;re not alone - and in most cases it can be treated
            without surgery.
          </p>
        </div>

        <div data-stagger className="grid grid-cols-2 gap-4 max-[600px]:grid-cols-1">
          {symptoms.map((s) => (
            <div
              key={s}
              className="flex items-center gap-[14px] rounded-[14px] border border-card-border bg-white px-5 py-[18px] shadow-card-sm"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mint text-teal">
                <CheckIcon size={18} />
              </span>
              <span className="text-[15.5px] font-semibold text-[#37474f]">{s}</span>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          {landing ? (
            <BookingModal concernDefault={concernDefault} className={bookClass}>
              Sounds Like Me - Book a Consultation
            </BookingModal>
          ) : (
            <LaneLink lane="book" href={bookHref} location="symptom_checklist" page={page} className={bookClass}>
              Sounds Like Me - Book a Consultation
            </LaneLink>
          )}
        </div>
      </div>
    </section>
  );
}
