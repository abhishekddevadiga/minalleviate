import Link from "next/link";
import { site } from "@/data/site";
import { locations } from "@/data/locations";
import { whatsappHref } from "@/data/conversion";
import LaneLink from "@/components/ui/LaneLink";
import { PhoneIcon, PinIcon, WhatsAppIcon } from "@/components/icons";

/** Clinic names as links to each branch's own location page. */
function ClinicLinks() {
  return (
    <span className="flex flex-wrap items-center gap-x-[6px]">
      {locations.map((l, i) => (
        <span key={l.name} className="inline-flex items-center gap-x-[6px]">
          {i > 0 && <span className="opacity-50">·</span>}
          <Link href={`/${l.slug}/`} className="transition-colors hover:text-white">
            {l.name}
          </Link>
        </span>
      ))}
    </span>
  );
}

/**
 * Phone-only clinic picker. The inline list needs ~330px, so below 600px it
 * would either wrap the bar to two lines or be hidden outright (it used to be
 * hidden). A <details> collapses it to a ~90px trigger and, being native, needs
 * no JavaScript — it works before hydration and adds nothing to the bundle.
 */
function ClinicDropdown() {
  return (
    <details className="group relative shrink-0">
      <summary className="flex cursor-pointer list-none items-center gap-[4px] whitespace-nowrap opacity-90 [&::-webkit-details-marker]:hidden">
        <PinIcon size={13} style={{ color: "#d2fba4" }} />
        <span className="text-[12.5px] font-semibold">{locations.length} Clinics</span>
        <svg
          width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden
          className="opacity-70 transition-transform duration-200 group-open:rotate-180"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </summary>
      {/* Anchored to the trigger's RIGHT edge. The trigger sits mid-bar, so a
          left-anchored panel ran past the viewport on a 320px screen. */}
      <div className="absolute right-0 top-full z-[70] mt-[7px] w-[196px] max-w-[calc(100vw-32px)] overflow-hidden rounded-[12px] border border-card-border bg-white py-[6px] shadow-card-hover">
        {locations.map((l) => (
          <Link
            key={l.name}
            href={`/${l.slug}/`}
            className="block px-4 py-[9px] text-[14px] font-semibold text-azure transition-colors hover:bg-mint hover:text-teal"
          >
            {l.name}
          </Link>
        ))}
      </div>
    </details>
  );
}

export default function TopBar({
  variant = "home",
  waMessage,
  page,
  showClinics = true,
}: {
  variant?: "home" | "condition";
  waMessage: string;
  page: string;
  /**
   * The branch picker. Off on the campaign landing pages: every one of those
   * links leaves the page, which is the one thing a paid landing page is built
   * not to do. The call and WhatsApp actions stay — those convert here.
   */
  showClinics?: boolean;
}) {
  return (
    <div className="bg-ink text-[13.5px] text-topbar-text">
      {/* Single row at every width. Phone + WhatsApp need ~442px side by side,
          so below 600px the "Call us at" label is dropped and the CTA shortens
          to "WhatsApp" — that fits from 320px up without wrapping. */}
      <div className="mx-auto flex max-w-content flex-nowrap items-center justify-between gap-3 px-6 py-[9px] max-[600px]:gap-2">
        {variant === "home" ? (
          <>
            <div className="flex min-w-0 flex-nowrap items-center gap-x-5 max-[600px]:gap-x-2">
              <LaneLink lane="call" href={site.phoneHref} location="top_bar" page={page} className="inline-flex items-center gap-[8px] whitespace-nowrap max-[600px]:gap-[6px]">
                <PhoneIcon size={16} style={{ color: "#d2fba4" }} />
                <span className="text-[11px] font-semibold uppercase tracking-[.5px] opacity-75 max-[600px]:hidden">Call us at</span>
                <strong className="text-[15.5px] font-extrabold text-white max-[600px]:text-[14px]">{site.phone}</strong>
              </LaneLink>
              <span className="inline-flex items-center gap-[7px] opacity-85 max-[600px]:hidden">
                <PinIcon size={14} style={{ color: "#d2fba4" }} />
                <ClinicLinks />
              </span>
              <span className="hidden max-[600px]:inline-flex">
                <ClinicDropdown />
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <LaneLink lane="whatsapp" href={whatsappHref(waMessage)} location="top_bar" page={page} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-[6px] whitespace-nowrap" aria-label="Chat on WhatsApp">
                <WhatsAppIcon size={15} />
                <span className="max-[600px]:hidden">Chat on WhatsApp</span>
                {/* Icon-only on the narrowest phones so the clinic picker fits. */}
                <span className="hidden max-[600px]:inline max-[400px]:hidden">WhatsApp</span>
              </LaneLink>
            </div>
          </>
        ) : (
          <>
            {/* Same shape as the home bar: brand contact on the left, WhatsApp on
                the right. Keeping the clinic picker in the LEFT group matters —
                anchored to the right edge its panel opened off-screen. */}
            <div className="flex min-w-0 flex-nowrap items-center gap-x-5 max-[600px]:gap-x-2">
              <LaneLink lane="call" href={site.phoneHref} location="top_bar" page={page} className="inline-flex items-center gap-[8px] whitespace-nowrap max-[600px]:gap-[6px]">
                <PhoneIcon size={16} style={{ color: "#d2fba4" }} />
                <span className="text-[11px] font-semibold uppercase tracking-[.5px] opacity-75 max-[600px]:hidden">Call us at</span>
                <strong className="text-[15.5px] font-extrabold text-white max-[600px]:text-[14px]">{site.phone}</strong>
              </LaneLink>
              {showClinics && (
                <>
                  <span className="opacity-85 max-[600px]:hidden"><ClinicLinks /></span>
                  <span className="hidden max-[600px]:inline-flex"><ClinicDropdown /></span>
                </>
              )}
            </div>
            <div className="flex shrink-0 items-center gap-4">
              <LaneLink lane="whatsapp" href={whatsappHref(waMessage)} location="top_bar" page={page} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-[6px] whitespace-nowrap" aria-label="Chat on WhatsApp">
                <WhatsAppIcon size={15} />
                <span className="max-[600px]:hidden">Chat on WhatsApp</span>
                <span className="hidden max-[600px]:inline max-[400px]:hidden">WhatsApp</span>
              </LaneLink>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
