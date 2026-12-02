import type { Metadata } from "next";
import { notFound } from "next/navigation";
import ClassicLandingPage from "@/components/landing-classic/ClassicLandingPage";
import { classicLandingPages } from "@/data/landingClassic";

/**
 * Replicas of the three WordPress campaign landing pages, rebuilt as React.
 *
 * The slugs match the originals (`back-pain`, `knee-pain`,
 * `shoulder-and-neck-pain`) but the path does not: `/lp-back-pain` and its two
 * siblings already 301 to the new-design pages under `/lp/` (next.config.mjs),
 * so these live at `/lp-classic/<slug>/` until it is decided which set of
 * landing pages the campaigns should point at. Moving them is a rename of this
 * directory plus a redirect — no component or data change.
 *
 * noindex, like the `/lp/` pages: three landing pages carrying the same
 * treatment and doctor copy as the canonical condition pages would compete with
 * them in search. Paid traffic arrives by ad click, not by ranking.
 */
export const dynamicParams = false;

export function generateStaticParams() {
  return Object.keys(classicLandingPages).map((condition) => ({ condition }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ condition: string }>;
}): Promise<Metadata> {
  const data = classicLandingPages[(await params).condition];
  if (!data) return {};
  return {
    title: `${data.hero.h1Lead} ${data.hero.h1Rest} | Alleviate Pain Clinic`,
    description: data.hero.sub,
    robots: { index: false, follow: false },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ condition: string }>;
}) {
  const data = classicLandingPages[(await params).condition];
  if (!data) notFound();
  return <ClassicLandingPage data={data} />;
}
