import LaneLink from "@/components/ui/LaneLink";
import { PhoneIcon } from "@/components/icons";
import { site } from "@/data/site";
import { callHref } from "@/data/conversion";

/**
 * Persistent click-to-call button, bottom-right. Shows the actual phone number
 * (converts better than a generic "book" CTA — team's call). Desktop only:
 * hidden < 900px where MobileCTABar already carries the Call lane.
 */
export default function FloatingCall({
  page,
  phone = site.phone,
  phoneHref = callHref,
}: {
  page: string;
  /** Branch pages pass that clinic's own line instead of the central number. */
  phone?: string;
  phoneHref?: string;
}) {
  return (
    <LaneLink
      lane="call"
      href={phoneHref}
      location="floating_call"
      page={page}
      aria-label={`Call ${phone}`}
      // FloatingWhatsApp looks for this to decide whether to sit above the pill.
      data-floating-call=""
      // Hidden while a callback form is on screen, where it lay over the
      // form's submit button. See useHidesFloatingButtons.
      className="press fixed bottom-6 right-6 z-40 hidden items-center gap-[10px] rounded-full bg-lime px-5 py-[13px] font-sans text-[15px] font-bold text-ink shadow-float hover:bg-lime-hover hover:-translate-y-[2px] min-[901px]:inline-flex [body[data-callback-in-view]_&]:invisible"
    >
      <PhoneIcon size={18} />
      {phone}
    </LaneLink>
  );
}
