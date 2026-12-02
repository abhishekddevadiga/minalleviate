import { consultOffer as defaultOffer, CONSULT_FEE, type ConsultOffer as Offer } from "@/restructure-lp/data/conversionContent";
import { CheckIcon } from "@/restructure-lp/components/icons";
import LaneLink from "@/restructure-lp/components/ui/LaneLink";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";

/**
 * First-consultation offer / risk reducer with a pricing-transparency anchor
 * (Playbook §2.2 #7, §10). Removes cost anxiety before the FAQ + final CTA.
 */
export default function ConsultOffer({
  bookHref,
  page,
  landing = false,
  concernDefault = "",
  offer,
}: {
  bookHref: string;
  page: string;
  landing?: boolean;
  concernDefault?: string;
  /** Per-condition override — e.g. spine pages drop the ultrasound line. */
  offer?: Offer;
}) {
  const consultOffer = offer ?? defaultOffer;
  const bookClass =
    "press mt-7 inline-block cursor-pointer rounded-[11px] border-0 bg-lime px-8 py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover";
  return (
    <section className="reveal-section bg-azure py-[84px] text-white max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <div className="flex flex-wrap items-center gap-x-16 gap-y-10">
          <div className="min-w-[300px] flex-1 basis-[420px]">
            <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-lime">
              {consultOffer.eyebrow}
            </div>
            <h2 className="mt-3 text-[36px] font-light tracking-[-.3px] max-[600px]:text-[29px]">
              {consultOffer.title}
            </h2>
            <p className="mt-4 text-[17px] leading-[1.7] text-[#c9d8dc]">{consultOffer.body}</p>
            {landing ? (
              <BookingModal concernDefault={concernDefault} className={bookClass}>
                Book Your Consultation
              </BookingModal>
            ) : (
              <LaneLink lane="book" href={bookHref} location="consult_offer" page={page} className={bookClass}>
                Book Your Consultation
              </LaneLink>
            )}
          </div>

          <div className="min-w-[280px] flex-1 basis-[360px]">
            <div className="flex flex-col gap-4 rounded-[20px] border border-white/[.18] bg-white/[.06] p-8">
              {consultOffer.points.map((p) => (
                <div key={p} className="flex items-start gap-[13px]">
                  <span className="mt-[2px] flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-lime text-azure">
                    <CheckIcon size={15} />
                  </span>
                  <span className="text-[16px] leading-[1.5] text-white">{p}</span>
                </div>
              ))}
              {/* The fee belongs in the offer: an offer with no price reads
                  as free (NMC clause 8.1(x)). */}
              <p className="pl-[37px] font-sans text-[16px] font-bold text-lime">Consultation fee: {CONSULT_FEE}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
