/**
 * "The Alleviate Way" — the holistic, multidisciplinary system as one integrated
 * offering (image-guided injections + physiotherapy + nutrition + clinical
 * psychology).
 *
 * ponytail: pillar visuals are styled icon tiles, not <img>, so nothing renders
 * broken. Awards live in the dedicated <Awards /> card section (rendered right
 * after this one). The placeholder equipment block was removed — re-add a real
 * one only when the client supplies specific named equipment.
 */
const pillars = [
  {
    title: "Image-Guided Injections",
    text: "Ultrasound- and X-ray-guided precision so every injection reaches the exact source of pain - not blind, not guesswork.",
    icon: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M3 10h18M8 18v3M16 18v3M6 21h12"/>',
  },
  {
    title: "Physiotherapy",
    text: "Structured, therapist-led rehab that restores strength and movement so relief lasts well beyond the procedure.",
    icon: '<circle cx="12" cy="5" r="2.4"/><path d="M12 8v6m0 0-3 5m3-5 3 5M7 11h10"/>',
  },
  {
    title: "Nutrition",
    text: "Anti-inflammatory nutrition guidance that supports tissue healing and long-term joint health.",
    icon: '<path d="M12 3c4 0 7 3 7 8s-3 10-7 10-7-5-7-10 3-8 7-8z"/><path d="M12 3v18"/>',
  },
  {
    title: "Clinical Psychology",
    text: "Chronic pain is physical and mental. Our psychologists help you break the pain-stress cycle for a fuller recovery.",
    icon: '<path d="M12 3a7 7 0 0 0-4 12.7V19a2 2 0 0 0 2 2h4a2 2 0 0 0 2-2v-3.3A7 7 0 0 0 12 3z"/><path d="M9 22h6"/>',
  },
];

function Icon({ path }: { path: string }) {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" dangerouslySetInnerHTML={{ __html: path }} />
  );
}

export default function WhyChooseUs() {
  return (
    <section className="reveal-section bg-white py-[84px] max-[600px]:py-[58px]">
      <div className="mx-auto max-w-content px-6">
        <div className="mx-auto mb-[46px] max-w-[720px] text-center">
          <div className="font-sans text-[13px] font-bold uppercase tracking-[2.5px] text-teal">
            The Alleviate Way
          </div>
          <h2 className="mt-3 text-[36px] font-extrabold tracking-[-.8px] text-azure max-[600px]:text-[29px]">
            One{" "}
            <mark className="rounded-[6px] bg-lime px-[7px] text-azure">integrated system,</mark> not
            a single procedure
          </h2>
          <p className="mt-[14px] text-[16.5px] leading-[1.65] text-body">
            Lasting relief rarely comes from one treatment alone. We combine image-guided
            injections, physiotherapy, nutrition and clinical psychology into a single,
            coordinated plan - built around you.
          </p>
        </div>

        <div data-stagger className="grid grid-cols-4 gap-[22px] max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
          {pillars.map((p) => (
            <div key={p.title} className="rounded-[18px] border border-card-border p-7 shadow-card-sm">
              <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-[14px] bg-lime/60 text-azure">
                <Icon path={p.icon} />
              </div>
              <h3 className="text-[17.5px] font-bold text-azure">{p.title}</h3>
              <p className="mt-2 text-[14.5px] leading-[1.6] text-body">{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
