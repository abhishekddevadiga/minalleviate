import Image from "next/image";
import Link from "next/link";
import logoMark from "@/public/images/brand/logo-mark.png";
import { site } from "@/restructure-lp/data/site";
import { locations } from "@/restructure-lp/data/locations";
import { whatsappHref } from "@/restructure-lp/data/conversion";
import type { LaneConfig } from "@/restructure-lp/data/conversion";
import LaneLink from "@/restructure-lp/components/ui/LaneLink";

// 40px high on a phone, the least a thumb needs. 38px above that.
const contactBtn =
  "rounded-[9px] border border-white/25 px-4 py-2 transition-colors hover:bg-white/[.08] max-[600px]:py-[9px]";
/** The legal links, the same: padding makes each one 40px high on a phone. */
const legalLink = "transition-colors hover:text-white max-[600px]:inline-block max-[600px]:py-[11px]";

/**
 * A footer sized for a landing page.
 *
 * The landing footer before this one was the site's, and on a page whose job
 * is a single conversion it was costing most of a screen: a 72px lockup, a
 * two-column grid and the clinic list set as a vertical stack. This is the
 * same content — brand, blurb, the five branches, the phone line, the legal
 * row — in two short columns: who we are on the left, where and how to reach
 * us on the right.
 * The branch names are plain text, not links to their Google listings: this
 * is a paid landing page, and a link out is a visitor who leaves.
 *
 * The contact side is right-aligned so it closes on the page edge. On a phone
 * the columns stack into one left-aligned column.
 */
export default function CompactFooter({ lanes }: { lanes: LaneConfig }) {
  return (
    <footer className="bg-azure pb-5 pt-8 text-[#aebfc5] max-[600px]:pt-6">
      <div className="mx-auto max-w-content px-6">
        <div className="flex items-start justify-between gap-8 max-[600px]:flex-col max-[600px]:gap-4">
          <div className="max-w-[430px]">
            <div className="flex items-center gap-[10px]">
              <Image src={logoMark} alt="" aria-hidden sizes="46px" className="block h-10 w-auto" />
              <span className="font-sans text-[16px] font-bold text-white">{site.name}</span>
            </div>
            <p className="mt-2 text-[13.5px] leading-[1.6]">
              Non-surgical pain management in Bangalore. We treat chronic pain and restore mobility
              using modern, minimally invasive techniques.
            </p>
          </div>

          <div className="flex flex-col items-end gap-3 max-[600px]:items-start">
            {/* The dots go on a phone: there the line wraps, and a dot would
                start the second line. The cap splits five as 3 + 2, not 4 + 1. */}
            <div className="flex flex-wrap justify-end gap-y-1 text-[13.5px] max-[600px]:max-w-[300px] max-[600px]:justify-start max-[600px]:gap-x-4">
              {locations.map((l, i) => (
                <span key={l.name} className="whitespace-nowrap">
                  {i > 0 && (
                    <span aria-hidden className="px-2 text-white/30 max-[600px]:hidden">
                      ·
                    </span>
                  )}
                  {l.name}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap gap-3 text-[13.5px] font-semibold text-white">
              <LaneLink
                lane="call"
                href={site.phoneHref}
                location="footer"
                page={lanes.page}
                className={contactBtn}
              >
                {site.phone}
              </LaneLink>
              <LaneLink
                lane="whatsapp"
                href={whatsappHref(lanes.waMessage)}
                location="footer"
                page={lanes.page}
                target="_blank"
                rel="noopener noreferrer"
                className={contactBtn}
              >
                WhatsApp
              </LaneLink>
            </div>
          </div>
        </div>

        {/* One left-aligned line: the floating call button sits over the
            bottom-right corner, so nothing clickable goes there. */}
        <div className="mt-6 flex flex-wrap gap-x-4 gap-y-1 border-t border-white/[.12] pt-3 text-[12.5px] max-[600px]:mt-4 max-[600px]:items-center max-[600px]:gap-y-0">
          <span>
            © {new Date().getFullYear()} {site.name}. All rights reserved.
          </span>
          <span className="whitespace-nowrap">
            <Link href="/privacy-policy/" className={legalLink}>
              Privacy Policy
            </Link>{" "}
            ·{" "}
            <Link href="/terms-and-conditions/" className={legalLink}>
              Terms of Service
            </Link>
          </span>
        </div>
        {/* The client asked for this on 29 Oct 2026, with the "AI" mark on
            each AI image (components/ui/AiMark.tsx). */}
        <p className="mt-2 text-[12px] leading-[1.5] text-white/60">
          The images on this page are for illustration only. Images marked &ldquo;AI&rdquo; are
          AI-generated.
        </p>
      </div>
    </footer>
  );
}
