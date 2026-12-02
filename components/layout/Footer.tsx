import Link from "next/link";
import Image from "next/image";
import logoWhite from "@/public/images/logo-white.png";
import { site, footerExplore, footerConditions, socialLinks } from "@/data/site";
import { locations, type Location } from "@/data/locations";
import LaneLink from "@/components/ui/LaneLink";
import {
  YouTubeIcon, InstagramIcon, FacebookIcon, LinkedInIcon, XIcon,
} from "@/components/icons";

/** Keyed by the label in data/site.ts, so that list stays the single source. */
const SOCIAL_ICONS: Record<string, (p: { size?: number }) => React.ReactElement> = {
  YouTube: YouTubeIcon,
  Instagram: InstagramIcon,
  Facebook: FacebookIcon,
  LinkedIn: LinkedInIcon,
  X: XIcon,
};


export default function Footer({
  activeCondition,
  location,
}: {
  activeCondition?: string;
  /** On a location page, show that branch's full NAP for local-SEO consistency. */
  location?: Location;
}) {
  return (
    <footer className="bg-ink pt-16 text-footer">
      <div className="mx-auto grid max-w-content grid-cols-[1.6fr_1fr_1fr_1.2fr] gap-10 px-6 max-[900px]:grid-cols-2 max-[600px]:grid-cols-2">
        <div>
          <div className="mb-5">
            <Image src={logoWhite} alt="Alleviate Pain Clinic" sizes="140px" className="block h-[72px] w-auto" />
          </div>
          <p className="max-w-[300px] text-[14.5px] leading-[1.7]">
            Non-surgical pain management in Bangalore. We treat chronic pain and restore mobility using
            modern, minimally invasive techniques.
          </p>

          {/* The old site's footer carried these; the rebuild's had no social
              links at all, so the clinic's channels were unreachable from the
              site. See data/site.ts on the renamed YouTube handle. */}
          <div className="mt-6 flex flex-wrap gap-3">
            {socialLinks.map((s) => {
              const Icon = SOCIAL_ICONS[s.label];
              return (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Alleviate Pain Clinic on ${s.label}`}
                  title={s.label}
                  className="flex h-[38px] w-[38px] items-center justify-center rounded-full border border-white/15 text-footer transition-colors hover:border-lime hover:text-lime"
                >
                  <Icon size={17} />
                </a>
              );
            })}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-[15px] font-bold text-white">Explore</h3>
          <div className="flex flex-col gap-[11px] text-[14.5px]">
            {footerExplore.map((l) => (
              <Link key={l.label} href={l.href} className="transition-colors hover:text-white">
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-[15px] font-bold text-white">Conditions</h3>
          <div className="flex flex-col gap-[11px] text-[14.5px]">
            {footerConditions.map((l) => (
              <Link
                key={l.label}
                href={l.href}
                className={
                  l.label === activeCondition
                    ? "text-white"
                    : "transition-colors hover:text-white"
                }
              >
                {l.label}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h3 className="mb-4 text-[15px] font-bold text-white">Our Clinics</h3>
          <div className="flex flex-col gap-[11px] text-[14.5px]">
            {locations.map((l) => (
              <a
                key={l.name}
                href={l.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="transition-colors hover:text-white"
              >
                {l.name}
              </a>
            ))}
          </div>
          <div className="mt-4 text-[14.5px] font-semibold text-white">{site.phone}</div>
        </div>
      </div>

      {location && (
        <div className="mt-12 border-t border-white/10">
          <div className="mx-auto max-w-content px-6 py-6 text-[14px] leading-[1.7]">
            <h4 className="mb-1 text-[15px] font-bold text-white">Alleviate {location.name}</h4>
            <address className="not-italic">
              {location.address}
              <br />
              <LaneLink
                lane="call"
                href={site.phoneHref}
                location="footer_nap"
                page={location.slug}
                className="font-semibold text-white hover:underline"
              >
                {site.phone}
              </LaneLink>
            </address>
          </div>
        </div>
      )}

      <div className="mt-12 border-t border-white/10">
        <div className="mx-auto flex max-w-content flex-wrap justify-between gap-[10px] px-6 py-[22px] text-[13.5px] text-[#8b9ba1]">
          <span>© 2026 Alleviate Pain Clinic. All rights reserved.</span>
          <span className="flex flex-wrap gap-x-4 gap-y-1">
            <Link href="/privacy-policy/" className="hover:text-white">Privacy Policy</Link>
            <Link href="/terms-and-conditions/" className="hover:text-white">Terms &amp; Conditions</Link>
            <Link href="/disclaimer/" className="hover:text-white">Disclaimer</Link>
            <Link href="/cookie-policy/" className="hover:text-white">Cookie Policy</Link>
            <Link href="/refund-and-cancellation-policy/" className="hover:text-white">Refund &amp; Cancellation</Link>
          </span>
        </div>
      </div>
    </footer>
  );
}
