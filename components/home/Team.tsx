import { doctors } from "@/data/doctors";
import { Photo } from "@/components/ui/Photo";
import { ArrowUpRight } from "@/components/icons";
import Carousel from "@/components/ui/Carousel";

export default function Team() {
  return (
    <section id="team" className="reveal-section relative overflow-hidden bg-cream py-[88px] max-[600px]:py-[58px]">
      <div className="relative mx-auto max-w-wide px-6">
        <div className="mb-12 flex flex-wrap items-start justify-between gap-8">
          <div className="max-w-[560px]">
            <h2 className="text-[44px] font-medium leading-[1.05] tracking-[-.4px] text-azure max-[600px]:text-[29px]">
              Meet the <span className="font-display italic text-teal">Exceptional Team</span>
            </h2>
            <p className="mt-4 text-[16.5px] leading-[1.6] text-body">
              A highly experienced team of pain specialists with years of specialised, non-surgical expertise.
            </p>
          </div>
          <a
            href="#contact"
            className="press whitespace-nowrap rounded-full bg-ink px-7 py-[14px] font-sans text-[15px] font-bold text-white hover:bg-black"
          >
            Meet the Team
          </a>
        </div>

        <Carousel
          step={384}
          visible={3}
          gap={24}
          variant="light"
          arrowSize={50}
          arrowInset={14}
          arrowTop="44%"
          ariaLabel="Our doctors"
        >
          {doctors.map((d) => (
            <div
              key={d.name}
              className="relative h-[440px] w-[360px] flex-[0_0_360px] overflow-hidden rounded-[18px] bg-mint-2"
            >
              <Photo src={d.img} alt={d.name} label={d.name} className="h-[440px] w-[360px]" sizes="360px" />
              <div className="absolute bottom-4 left-4 right-4 rounded-[14px] bg-white p-[18px] shadow-[0_12px_30px_rgba(35,70,84,.16)]">
                <h3 className="text-[18px] font-bold text-azure">{d.name}</h3>
                <p className="mt-1 min-h-[36px] text-[13px] leading-[1.45] text-muted">{d.quals}</p>
                <div className="my-3 h-px bg-card-border" />
                <a href={`/${d.slug}/`} className="flex items-center justify-between text-[14.5px] font-bold text-azure">
                  View profile
                  <ArrowUpRight size={16} className="text-teal" />
                </a>
              </div>
            </div>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
