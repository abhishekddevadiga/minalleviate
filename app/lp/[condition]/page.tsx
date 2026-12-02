import type { Metadata } from "next";
import { notFound } from "next/navigation";
import LandingV2Lp from "@/components/landing-v2/LandingV2Lp";
import GoogleAdsTag from "@/components/analytics/GoogleAdsTag";
import { conditionPages } from "@/data/conditionPages";
import { lpConditionRecords } from "@/data/landingV2";
import { lpDescription, lpTitle } from "@/data/landingV2/lpMeta";
import V2LandingPage from "@/restructure-lp/components/landing/LandingPage";
import { treatmentPages, v2Pages } from "@/restructure-lp/pages";
import { lpReviews, lpPatientVideos } from "@/lib/pageReviews";

// Standalone campaign landing pages, one per condition, in the v2 design the
// client approved on /lp-shoulder-v2/: no site navigation, booking by popup
// only. Each page's content is a record in data/landingV2/. noindex so they
// don't compete with the canonical /[condition] pages for search.
export const dynamicParams = false;

export function generateStaticParams() {
  // The -v2 and -treatment pages hold the new design, for the client to compare (restructure-lp/pages.ts).
  return [...Object.keys(conditionPages), ...Object.keys(v2Pages), ...Object.keys(treatmentPages)].map((condition) => ({ condition }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ condition: string }>;
}): Promise<Metadata> {
  const c = (await params).condition;
  const v2 = v2Pages[c] ?? treatmentPages[c];
  if (v2) return { title: v2.title, description: v2.description, robots: { index: false, follow: false } };
  const data = conditionPages[(await params).condition];
  if (!data) return {};
  return {
    title: lpTitle(data.hero.h1),
    description: lpDescription((await params).condition),
    robots: { index: false, follow: false },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ condition: string }>;
}) {
  const { condition } = await params;
  const v2 = v2Pages[condition] ?? treatmentPages[condition];
  if (v2)
    return (
      <>
        <V2LandingPage record={v2.record} reviews={lpReviews(condition)} videos={lpPatientVideos(condition)} />
        <GoogleAdsTag />
      </>
    );
  const record = lpConditionRecords[condition];
  if (!record) notFound();
  return (
    <>
      <LandingV2Lp record={record} reviews={lpReviews(condition)} videos={lpPatientVideos(condition)} />
      <GoogleAdsTag />
    </>
  );
}
