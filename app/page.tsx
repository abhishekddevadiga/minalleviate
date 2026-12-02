import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import { mainNav } from "@/data/nav";
import { homeLanes } from "@/data/conversion";

import Hero from "@/components/home/Hero";
import FeaturedIn from "@/components/home/FeaturedIn";
import Conditions from "@/components/home/Conditions";
import CureBand from "@/components/home/CureBand";
import Treatments from "@/components/home/Treatments";
import HowItWorks from "@/components/home/HowItWorks";
import Trust from "@/components/home/Trust";
import About from "@/components/home/About";
import Team from "@/components/home/Team";
import Awards from "@/components/home/Awards";
import Testimonials from "@/components/home/Testimonials";
import Locations from "@/components/home/Locations";
import ContactCTA from "@/components/home/ContactCTA";
import { site, socialLinks } from "@/data/site";
import { locations } from "@/data/locations";

// Organisation-level MedicalClinic markup. Each branch page already carries its
// own MedicalClinic node; this is the parent entity Google attaches the
// knowledge panel and local pack to, and the home page had no structured data
// at all. Every value is drawn from data/ rather than restated, so the markup
// cannot drift from what the page actually says.
const homeJsonLd = {
  "@context": "https://schema.org",
  "@type": "MedicalClinic",
  name: site.name,
  description:
    "Non-surgical, interventional pain management across 5 clinics in Bangalore.",
  url: "https://alleviatepainclinic.com/",
  telephone: site.phone,
  medicalSpecialty: "PainMedicine",
  address: {
    "@type": "PostalAddress",
    addressLocality: "Bengaluru",
    addressRegion: "Karnataka",
    addressCountry: "IN",
  },
  areaServed: { "@type": "City", name: "Bengaluru" },
  // The clinic's own channels. This is how Google ties the site to the YouTube
  // and Instagram accounts as one entity — and the old site's sameAs pointed at
  // a YouTube handle that now 404s, so it was asserting a dead profile.
  sameAs: socialLinks.map((s) => s.href),
  // The branch pages, so Google can tie the five locations to one organisation.
  department: locations.map((l) => ({
    "@type": "MedicalClinic",
    name: `${site.name} - ${l.name}`,
    url: `https://alleviatepainclinic.com/${l.slug}/`,
    address: {
      "@type": "PostalAddress",
      streetAddress: l.area,
      addressLocality: "Bengaluru",
      addressRegion: "Karnataka",
      addressCountry: "IN",
    },
    telephone: site.phone,
  })),
};

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(homeJsonLd) }}
      />
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
      <Header nav={mainNav} activeLabel="Home" lanes={homeLanes} topVariant="home" />
      <main>
        <Hero />
        <FeaturedIn />
        <Conditions />
        <CureBand />
        <Treatments />
        <HowItWorks />
        <Trust />
        <About />
        <Team />
        <Awards />
        {/* Patient videos and 5-star reviews in one band (client, 27 Nov
            2026). It replaces the old video and review bands, which showed
            the same kind of content twice. */}
        <Testimonials />
        <Locations />
        <ContactCTA />
      </main>
      <Footer />
      </div>
      <MobileCTABar lanes={homeLanes} />
    </>
  );
}
