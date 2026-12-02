import { site } from "@/data/site";
import { PhoneIcon, WhatsAppIcon } from "@/components/icons";
import LaneLink from "@/components/ui/LaneLink";
import { homeLanes, whatsappHref } from "@/data/conversion";

export default function ContactCTA() {
  return (
    <section id="contact" className="reveal-section relative overflow-hidden bg-azure py-[84px] text-white max-[600px]:py-[58px]">
      <div className="relative mx-auto max-w-[1000px] px-6 text-center">
        <h2 className="text-[42px] font-light tracking-[-.2px] max-[600px]:text-[29px]">
          Ready to Live Pain-Free?
        </h2>
        <p className="mt-[14px] text-[18px] text-[#c9d8dc]">
          Book a consultation at any of our five Bangalore clinics. Our specialists are ready to help.
        </p>
        {/* Final CTA block carries all three lanes (Playbook §2.2). */}
        <div className="mt-[30px] flex flex-wrap justify-center gap-[14px]">
          <LaneLink
            lane="call"
            href={site.phoneHref}
            location="final_cta"
            page={homeLanes.page}
            className="press inline-flex items-center gap-[9px] rounded-[11px] bg-white px-[30px] py-[15px] font-sans text-[16px] font-bold text-azure hover:bg-[#e9f1ef]"
          >
            <PhoneIcon size={18} className="text-teal" />
            {site.phone}
          </LaneLink>
          <LaneLink
            lane="whatsapp"
            href={whatsappHref(homeLanes.waMessage)}
            location="final_cta"
            page={homeLanes.page}
            target="_blank"
            rel="noopener noreferrer"
            className="press inline-flex items-center gap-[9px] rounded-[11px] border-[1.5px] border-white/35 px-[30px] py-[15px] font-sans text-[16px] font-bold text-white hover:bg-white/[.08]"
          >
            <WhatsAppIcon size={18} />
            Chat on WhatsApp
          </LaneLink>
          <LaneLink
            lane="book"
            href={homeLanes.bookHref}
            location="final_cta"
            page={homeLanes.page}
            className="press rounded-[11px] bg-lime px-[30px] py-[15px] font-sans text-[16px] font-bold text-ink hover:bg-lime-hover"
          >
            Book Your Consultation
          </LaneLink>
        </div>
      </div>
    </section>
  );
}
