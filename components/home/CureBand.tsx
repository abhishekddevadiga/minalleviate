import Rich from "@/components/ui/Rich";
import { home } from "@/data/home";

export default function CureBand() {
  return (
    <section className="reveal-section relative overflow-hidden bg-azure text-white">
      <div className="mx-auto flex max-w-content flex-wrap items-center justify-between gap-6 px-6 py-14">
        <div>
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-lime">
            {home.cureBand.eyebrow}
          </div>
          <h2 className="mt-[10px] text-[38px] font-light leading-[1.1] tracking-[-.2px] max-[600px]:text-[29px]">
            <Rich text={home.cureBand.title} accent="font-display font-medium italic text-lime" />
          </h2>
        </div>
        <a
          href="#treatments"
          className="press whitespace-nowrap rounded-[11px] bg-white px-[30px] py-[15px] font-sans text-[16px] font-bold text-azure hover:bg-[#e9f1ef]"
        >
          {home.cureBand.cta}
        </a>
      </div>
    </section>
  );
}
