import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ConditionPage from "@/components/condition/ConditionPage";
import LocationPage from "@/components/location/LocationPage";
import DoctorPage from "@/components/doctor/DoctorPage";
import TreatmentPage from "@/components/treatment/TreatmentPage";
import MigratedPage from "@/components/page/MigratedPage";
import ContactPage from "@/components/page/ContactPage";
import AboutPage from "@/components/page/AboutPage";
import TestimonialsPage from "@/components/page/TestimonialsPage";
import MediaPage from "@/components/page/MediaPage";
import VideoSpotlightPage from "@/components/page/VideoSpotlightPage";
import FellowshipPage from "@/components/page/FellowshipPage";
import AffiliatesPage from "@/components/page/AffiliatesPage";
import CoursesPage from "@/components/page/CoursesPage";
import ManagementTeamPage from "@/components/page/ManagementTeamPage";
import { conditionPages } from "@/data/conditionPages";
import { locations, locationBySlug } from "@/data/locations";
import { doctors, doctorBySlug } from "@/data/doctors";
import { treatments, treatmentBySlug } from "@/data/treatments";
import { staffProfiles, staffBySlug } from "@/data/staff";
import { contentPages, contentBySlug } from "@/data/contentPages";
import { aboutRelated } from "@/data/aboutPage";

// One flat root namespace for conditions, treatment hubs, standalone therapies,
// locations and doctor profiles — matching the live site's URLs. Static routes
// (/book, /treatment, …) and unknown slugs 404 (dynamicParams=false).
export const dynamicParams = false;

/**
 * Pages with a purpose-built component rather than the generic migrated-page
 * shell. Their contentPages.ts entries stay — that is still where the slug,
 * metadata and `generateStaticParams` entry come from — but the WordPress text
 * scrape underneath them was only ever a fraction of the real page, so the body
 * is rebuilt from data/aboutPage.ts, data/testimonials.ts and the rest.
 */
const CONTACT_SLUG = "contact-us";

const REBUILT: Record<string, () => React.ReactElement> = {
  "about-us": AboutPage,
  testimonials: TestimonialsPage,
  media: MediaPage,
  "video-spotlight": VideoSpotlightPage,
  fellowship: FellowshipPage,
  affiliates: AffiliatesPage,
  courses: CoursesPage,
  "management-team": ManagementTeamPage,
};

export function generateStaticParams() {
  return [
    ...Object.keys(conditionPages),
    ...treatments.filter((t) => t.kind !== "inner").map((t) => t.slug),
    ...locations.map((l) => l.slug),
    ...doctors.map((d) => d.slug),
    // Staff profiles that doctors.ts doesn't already cover.
    ...staffProfiles.filter((s) => !doctors.some((d) => d.slug === s.slug)).map((s) => s.slug),
    ...contentPages.map((c) => c.slug),
  ].map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const condition = conditionPages[slug];
  if (condition) {
    return { title: `${condition.hero.h1} | Alleviate Pain Clinic`, description: condition.hero.subhead };
  }
  const treatment = treatmentBySlug(slug);
  if (treatment) {
    return {
      title: treatment.metaTitle || `${treatment.name} | Alleviate Pain Clinic`,
      description: treatment.metaDesc || treatment.blurb,
      alternates: { canonical: `/${slug}/` },
    };
  }
  const location = locationBySlug(slug);
  if (location) {
    return {
      title: `Pain Clinic in ${location.name}, Bengaluru | Alleviate`,
      description: location.metaDesc,
      alternates: { canonical: `/${slug}/` },
    };
  }
  const doctor = doctorBySlug(slug);
  if (doctor) {
    return {
      title: `${doctor.name} - Pain Specialist | Alleviate Pain Clinic`,
      description: doctor.metaDesc,
    };
  }
  if (slug === CONTACT_SLUG) {
    return {
      title: "Contact Us | Alleviate Pain Clinic",
      description:
        "Contact Alleviate Pain Clinic - five non-surgical pain clinics across Bengaluru. Addresses, phone numbers, opening hours, and a callback request form.",
      alternates: { canonical: "/contact-us/" },
    };
  }
  const content = contentBySlug(slug);
  if (content) {
    return {
      title: content.metaTitle || `${content.name} | Alleviate Pain Clinic`,
      description: content.metaDesc,
      alternates: { canonical: `/${slug}/` },
    };
  }
  const staff = staffBySlug(slug);
  if (staff) {
    return {
      title: staff.metaTitle || `${staff.name} | Alleviate Pain Clinic`,
      description: staff.metaDesc,
      alternates: { canonical: `/${slug}/` },
    };
  }
  return {};
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const condition = conditionPages[slug];
  if (condition) return <ConditionPage data={condition} />;

  const treatment = treatmentBySlug(slug);
  if (treatment) return <TreatmentPage data={treatment} />;

  const location = locationBySlug(slug);
  if (location) return <LocationPage location={location} />;

  const doctor = doctorBySlug(slug);
  if (doctor) return <DoctorPage doctor={doctor} />;

  // Contact has a purpose-built page rather than the MigratedPage shell — see
  // the note at the top of data/contactPage.ts. contentPages.ts is generated
  // from the old WordPress export, so its `contact-us` entry stays (and keeps
  // the slug in generateStaticParams); it just never gets rendered.
  if (slug === CONTACT_SLUG) return <ContactPage />;

  const Rebuilt = REBUILT[slug];
  if (Rebuilt) return <Rebuilt />;

  const content = contentBySlug(slug);
  if (content) {
    return (
      <MigratedPage
        slug={content.slug}
        name={content.name}
        title={content.title}
        lead={content.metaDesc}
        img={content.img}
        eyebrow={content.group}
        sections={content.sections}
        faqs={content.faqs}
        related={aboutRelated(content.slug, 5)}
      />
    );
  }

  // Staff without a hand-authored profile in doctors.ts.
  const staff = staffBySlug(slug);
  if (staff) {
    return (
      <MigratedPage
        slug={staff.slug}
        name={staff.name}
        title={staff.title}
        lead={staff.metaDesc}
        img={staff.img}
        imgPortrait
        eyebrow="Our Team"
        sections={staff.sections}
        ctaHeading={<>Book a consultation with <span className="text-lime">{staff.name}</span></>}
        related={[
          { href: "/our-team/", label: "Our Team" },
          { href: "/about-us/", label: "About Alleviate" },
          { href: "/our-clinics/", label: "Our Clinics" },
          { href: "/testimonials/", label: "Patient Stories" },
        ]}
      />
    );
  }

  notFound();
}
