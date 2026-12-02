import LaneLink from "@/restructure-lp/components/ui/LaneLink";
import BookingModal from "@/restructure-lp/components/ui/BookingModal";
import { PhoneIcon, WhatsAppIcon } from "@/restructure-lp/components/icons";
import { site } from "@/restructure-lp/data/site";
import { callHref, whatsappHref, type LaneConfig } from "@/restructure-lp/data/conversion";

function CalendarIcon({ size = 22 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </svg>
  );
}

/**
 * Sticky bottom bar carrying all three conversion lanes at all times on mobile.
 * Playbook §2.4 / §3.1: this single element typically lifts conversions
 * 15–30%. Book is the dominant lane; Call and WhatsApp stay visible.
 * Hidden ≥900px (desktop keeps the inline CTAs + header button).
 */
export default function MobileCTABar({
  lanes,
  landing = false,
  concernDefault = "",
  phone = site.phone,
  phoneHref = callHref,
  afterScroll = false,
}: {
  lanes: LaneConfig;
  landing?: boolean;
  concernDefault?: string;
  /** Branch pages pass that clinic's own line instead of the central number. */
  phone?: string;
  phoneHref?: string;
  /**
   * Hold the bar back until the visitor scrolls, so the first screen shows the
   * hero's figures in the 60px the bar would cover. The v2 landing pages set
   * it. See `.cta-after-scroll` in app/globals.css.
   */
  afterScroll?: boolean;
}) {
  const cell =
    "press flex min-h-[52px] flex-col items-center justify-center gap-[3px] py-2 text-[12px] font-bold";

  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-50 hidden grid-cols-3 border-t border-card-border bg-white shadow-[0_-6px_20px_rgba(35,70,84,.12)] max-[900px]:grid ${afterScroll ? "cta-after-scroll" : ""}`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      role="navigation"
      aria-label="Quick contact"
    >
      <LaneLink lane="call" href={phoneHref} location="sticky_bar" page={lanes.page} className={`${cell} text-azure`} aria-label={`Call ${phone}`}>
        <PhoneIcon size={20} className="text-teal" />
        Call
      </LaneLink>

      <LaneLink lane="whatsapp" href={whatsappHref(lanes.waMessage)} location="sticky_bar" page={lanes.page} className={`${cell} border-x border-card-border text-azure`} aria-label="Chat on WhatsApp" rel="noopener noreferrer" target="_blank">
        <WhatsAppIcon size={20} />
        WhatsApp
      </LaneLink>

      {landing ? (
        <BookingModal concernDefault={concernDefault} className={`${cell} bg-lime text-ink`}>
          <CalendarIcon size={20} />
          Book
        </BookingModal>
      ) : (
        <LaneLink lane="book" href={lanes.bookHref} location="sticky_bar" page={lanes.page} className={`${cell} bg-lime text-ink`} aria-label="Book your consultation">
          <CalendarIcon size={20} />
          Book
        </LaneLink>
      )}
    </div>
  );
}
