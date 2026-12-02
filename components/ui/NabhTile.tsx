import Image from "next/image";
import nabhEmblem from "@/public/images/nabh-logo-E59469F2F9-seeklogo.com_.png";

/**
 * NABH accreditation trust tile — the landing-page treatment: the official
 * full-colour emblem beside a two-line claim, in a glass tile sized to sit
 * alongside the hero's rating tile on a dark (azure) background.
 *
 * This replaced the full-width pill strip that used to run under the nav on
 * /awards, /our-team and the clinic pages. That strip floated in the gap
 * between the teal header and the page body, belonging to neither, and read
 * as a stray banner rather than a credential. Inside the hero it sits with the
 * other trust signals, which is where visitors already look for them.
 */
export default function NabhTile() {
  return (
    <div className="inline-flex items-center gap-3 rounded-[14px] border border-white/[.18] bg-white/10 px-[16px] py-[11px] max-[600px]:gap-3 max-[600px]:px-4 max-[600px]:py-3">
      <Image
        src={nabhEmblem}
        alt=""
        aria-hidden
        sizes="44px"
        className="h-[44px] w-auto max-[600px]:h-[40px]"
      />
      <div className="leading-tight">
        <div className="font-sans text-[18px] font-extrabold text-white max-[600px]:text-[17px]">NABH Accredited</div>
        <div className="text-[12.5px] text-[#e9f1f0] max-[600px]:text-[12px]">Patient safety &amp; quality</div>
      </div>
    </div>
  );
}
