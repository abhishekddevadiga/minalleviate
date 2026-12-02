import { aboutBullets } from "@/data/home";
import { Photo } from "@/components/ui/Photo";
import { CheckIcon } from "@/components/icons";

export default function About() {
  return (
    <section id="about" className="reveal-section bg-lime py-[88px] max-[600px]:py-[58px]">
      <div className="mx-auto flex max-w-content flex-wrap items-center gap-14 px-6">
        <div className="relative min-w-[300px] flex-1 basis-[380px]">
          <Photo
            src="/images/clinic/sadashivanagar-team.webp"
            alt="Doctors and staff of Alleviate Pain Clinic at the Sadashivanagar reception"
            className="w-full rounded-[22px]"
            style={{ height: 420 }}
            sizes="(max-width: 900px) 92vw, 45vw"
            quality={60}
          />
        </div>
        <div className="min-w-[320px] flex-1 basis-[420px]">
          <div className="font-sans text-[13px] font-medium uppercase tracking-[2.5px] text-teal">
            Alleviate Pain Clinic
          </div>
          <h2 className="mt-3 text-[40px] font-light leading-[1.1] tracking-[-.2px] text-azure max-[600px]:text-[29px]">
            The Non-Surgical <span className="font-display italic text-azure">Pain Experts</span>
          </h2>
          <p className="mt-[18px] text-[17px] leading-[1.7] text-[#3b5540]">
            Our aim is to treat pain without surgery and help people suffering from chronic pain regain
            mobility and enjoy life to the fullest. Our experts use modern techniques that relieve pain
            without surgery - and create awareness about &apos;Pain Management&apos; as a concept in the country.
          </p>
          <div className="mt-[26px] flex flex-col gap-[14px]">
            {aboutBullets.map((b) => (
              <div key={b} className="flex items-start gap-[13px]">
                <CheckIcon size={22} className="mt-px shrink-0 text-teal" />
                <span className="text-[16px] font-semibold text-azure">{b}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
