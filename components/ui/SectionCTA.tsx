import LaneLink from "@/components/ui/LaneLink";
import BookingModal from "@/components/ui/BookingModal";
import { PhoneIcon } from "@/components/icons";
import { site } from "@/data/site";
import { callHref } from "@/data/conversion";

/**
 * Compact inline CTA band, dropped between content sections (team wants a CTA
 * after roughly every 2 sections — not every one). Landing pages open the
 * booking popup; canonical pages deep-link to /book. Call is always shown.
 */
export default function SectionCTA({
  text,
  bookHref,
  page,
  landing = false,
  concernDefault = "",
  phone = site.phone,
  phoneHref = callHref,
}: {
  text: string;
  bookHref: string;
  page: string;
  landing?: boolean;
  concernDefault?: string;
  /** Branch pages pass that clinic's own line instead of the central number. */
  phone?: string;
  phoneHref?: string;
}) {
  const bookClass =
    "press inline-block cursor-pointer rounded-[11px] border-0 bg-lime px-7 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover";
  return (
    <section className="bg-cream">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-5 px-6 py-9">
        <p className="max-w-[620px] text-[18px] font-semibold leading-[1.4] text-azure max-[600px]:text-[16px]">
          {text}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {landing ? (
            <BookingModal concernDefault={concernDefault} className={bookClass}>
              Book a Consultation
            </BookingModal>
          ) : (
            <LaneLink lane="book" href={bookHref} location="section_cta" page={page} className={bookClass}>
              Book a Consultation
            </LaneLink>
          )}
          <LaneLink
            lane="call"
            href={phoneHref}
            location="section_cta"
            page={page}
            className="press inline-flex items-center gap-[8px] rounded-[11px] border-[1.5px] border-azure/25 px-6 py-[13px] font-sans text-[15px] font-bold text-azure hover:bg-azure/[.05]"
          >
            <PhoneIcon size={17} className="text-teal" />
            {phone}
          </LaneLink>
        </div>
      </div>
    </section>
  );
}
