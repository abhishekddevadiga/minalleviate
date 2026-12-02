import Image from "next/image";
import logoWhite from "@/public/images/logo-white.png";
import { site } from "@/data/site";
import { locations } from "@/data/locations";

/**
 * Minimal footer for standalone landing pages: brand, blurb, clinic locations
 * (external Google listings) + phone. No internal page links — nothing routes
 * off the landing page.
 */
export default function LandingFooter() {
  return (
    <footer className="bg-ink pt-16 text-footer">
      <div className="mx-auto grid max-w-content grid-cols-[1.6fr_1fr] gap-10 px-6 max-[600px]:grid-cols-1">
        <div>
          <div className="mb-5">
            <Image src={logoWhite} alt="Alleviate Pain Clinic" sizes="140px" className="block h-[72px] w-auto" />
          </div>
          <p className="max-w-[340px] text-[14.5px] leading-[1.7]">
            Non-surgical pain management in Bangalore. We treat chronic pain and restore mobility using
            modern, minimally invasive techniques.
          </p>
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

      <div className="mt-12 border-t border-white/10">
        <div className="mx-auto flex max-w-content flex-wrap justify-between gap-[10px] px-6 py-[22px] text-[13.5px] text-[#8b9ba1]">
          <span>© 2026 Alleviate Pain Clinic. All rights reserved.</span>
          <span>Privacy Policy · Terms of Service</span>
        </div>
      </div>
    </footer>
  );
}
