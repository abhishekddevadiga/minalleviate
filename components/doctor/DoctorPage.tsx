import Link from "next/link";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import LaneLink from "@/components/ui/LaneLink";
import { Photo } from "@/components/ui/Photo";
import Reviews from "@/components/home/Reviews";
import { mainNav } from "@/data/nav";
import { doctorLanes } from "@/data/conversion";
import { doctors, type Doctor } from "@/data/doctors";
import { ArrowUpRight, CheckIcon } from "@/components/icons";

/** A titled bullet list — reused for Education / Experience / Awards. Renders nothing when empty. */
function CredList({ title, items }: { title: string; items?: string[] }) {
  if (!items?.length) return null;
  return (
    <div>
      <h3 className="text-[13px] font-bold uppercase tracking-[2px] text-teal">{title}</h3>
      <ul className="mt-3 flex flex-col gap-[10px]">
        {items.map((it, i) => (
          <li key={i} className="flex items-start gap-[10px] text-[15.5px] leading-[1.6] text-body">
            <span className="mt-[3px] flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-mint text-teal">
              <CheckIcon size={13} />
            </span>
            {it}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function DoctorPage({ doctor }: { doctor: Doctor }) {
  const lanes = doctorLanes(doctor.name);
  const others = doctors.filter((d) => d.slug !== doctor.slug).slice(0, 4);

  // Physician structured data — helps brand-name searches + AI Overviews land
  // here with rich doctor info (brief §4). Optional fields only added when present.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Physician",
    name: doctor.name,
    description: doctor.bio,
    medicalSpecialty: "PainMedicine",
    url: `https://alleviatepainclinic.com/${doctor.slug}/`,
    worksFor: { "@type": "MedicalClinic", name: "Alleviate Pain Clinic" },
    knowsAbout: doctor.expertise,
    ...(doctor.awards?.length ? { award: doctor.awards } : {}),
    ...(doctor.education?.length
      ? { hasCredential: doctor.education.map((e) => ({ "@type": "EducationalOccupationalCredential", name: e })) }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="Doctors" lanes={lanes} topVariant="home" />

        <main className="bg-cream">
          {/* No visible breadcrumb: the hero opens the page directly. Any
              BreadcrumbList JSON-LD on the page is kept — it drives the trail
              shown in search results, which is independent of the on-page one. */}

          {/* Profile */}
          <section className="mx-auto grid max-w-content grid-cols-[360px_1fr] gap-12 px-6 py-12 max-[900px]:grid-cols-1 max-[900px]:gap-8 max-[600px]:py-8">
            <div className="h-[440px] w-[360px] overflow-hidden rounded-[18px] bg-mint-2 max-[600px]:h-[380px] max-[600px]:w-full">
              <Photo
                src={doctor.img}
                alt={doctor.name}
                label={doctor.name}
                className="h-full w-full"
                sizes="360px"
              />
            </div>

            <div>
              <h1 className="text-[38px] font-extrabold leading-[1.1] text-azure max-[600px]:text-[28px]">
                {doctor.name}
              </h1>
              <p className="mt-2 text-[17px] font-semibold text-teal">{doctor.title}</p>
              <p className="mt-3 text-[15px] leading-[1.6] text-muted">{doctor.quals}</p>

              <div className="mt-6 flex flex-wrap gap-2">
                {doctor.expertise.map((e) => (
                  <span
                    key={e}
                    className="rounded-full bg-mint px-4 py-[7px] text-[13.5px] font-semibold text-azure"
                  >
                    {e}
                  </span>
                ))}
              </div>

              <div className="mt-6 flex max-w-[640px] flex-col gap-4">
                {doctor.bio.split("\n\n").map((para, i) => (
                  <p key={i} className="text-[16.5px] leading-[1.7] text-body">{para}</p>
                ))}
              </div>

              <LaneLink
                lane="book"
                href={lanes.bookHref}
                location="doctor_body"
                page={lanes.page}
                className="press mt-7 inline-flex rounded-[10px] bg-lime px-6 py-[13px] font-sans text-[15px] font-bold text-ink hover:bg-lime-hover"
              >
                Book an Appointment
              </LaneLink>
            </div>
          </section>

          {/* Case volume — select doctors only (brief §4) */}
          {doctor.caseVolume?.length ? (
            <section className="bg-azure text-white">
              <div className="mx-auto flex max-w-content flex-wrap gap-x-14 gap-y-6 px-6 py-9">
                {doctor.caseVolume.map((c) => (
                  <div key={c.label}>
                    <div className="font-sans text-[34px] font-extrabold leading-none text-lime max-[600px]:text-[27px]">{c.value}</div>
                    <div className="mt-2 text-[14px] text-[#c9d8dc]">{c.label}</div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {/* Education · Experience · Awards (brief §4) */}
          {doctor.education?.length || doctor.experience?.length || doctor.awards?.length ? (
            <section className="border-t border-card-border bg-white">
              <div className="mx-auto grid max-w-content grid-cols-2 gap-x-12 gap-y-10 px-6 py-12 max-[900px]:grid-cols-1">
                <CredList title="Education" items={doctor.education} />
                <CredList title="Experience" items={doctor.experience} />
                <CredList title="Awards & Certifications" items={doctor.awards} />
              </div>
            </section>
          ) : null}

          {/* Doctor-specific testimonials (brief §4) */}
          {doctor.testimonials?.length ? (
            <section className="border-t border-card-border bg-cream">
              <div className="mx-auto max-w-content px-6 py-12">
                <h2 className="text-[24px] font-bold text-azure max-[600px]:text-[20px]">
                  What patients say about {doctor.name}
                </h2>
                <div className="mt-7 grid grid-cols-2 gap-5 max-[900px]:grid-cols-1">
                  {doctor.testimonials.map((t, i) => (
                    <blockquote key={i} className="rounded-[14px] border border-card-border bg-white p-6">
                      <p className="text-[16px] leading-[1.65] text-body">&ldquo;{t.quote}&rdquo;</p>
                      <footer className="mt-3 text-[13.5px] font-semibold text-teal">- {t.name}</footer>
                    </blockquote>
                  ))}
                </div>
              </div>
            </section>
          ) : null}

          {/* Other doctors — interlinking */}
          <section className="border-t border-card-border bg-white">
            <div className="mx-auto max-w-content px-6 py-12">
              <h2 className="text-[24px] font-bold text-azure max-[600px]:text-[20px]">
                Meet the rest of our team
              </h2>
              <div className="mt-7 grid grid-cols-4 gap-4 max-[900px]:grid-cols-2 max-[600px]:grid-cols-1">
                {others.map((d) => (
                  <Link
                    key={d.slug}
                    href={`/${d.slug}/`}
                    className="group flex h-full flex-col rounded-[14px] border border-card-border bg-cream p-5 transition-colors hover:border-teal"
                  >
                    <h3 className="text-[16px] font-bold text-azure">{d.name}</h3>
                    <p className="mt-1 text-[13px] leading-[1.4] text-muted">{d.title}</p>
                    <span className="mt-auto inline-flex items-center gap-1 pt-3 text-[14px] font-bold text-teal">
                      View profile
                      <ArrowUpRight size={15} />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </section>
          <Reviews />
        </main>

        <Footer />
      </div>
      <MobileCTABar lanes={lanes} />
    </>
  );
}
