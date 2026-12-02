import type { Metadata } from "next";
import FellowshipProgrammePage from "@/components/page/FellowshipProgrammePage";

/**
 * A static segment, so it wins over app/[slug]/[sub]/page.tsx without any
 * change there. Registered in app/sitemap.ts by hand for the same reason — the
 * sitemap builds from the data files, and this route has none.
 */
export const metadata: Metadata = {
  title: "Pain Medicine Fellowship Programme | Alleviate Pain Clinic",
  description:
    "The Alleviate Pain Medicine Fellowship: durations and fees, eligibility criteria, curriculum, clinical rotations, faculty and how to apply. Observational and hands-on placements in Bangalore.",
  alternates: { canonical: "/fellowship/programme/" },
};

export default function Page() {
  return <FellowshipProgrammePage />;
}
