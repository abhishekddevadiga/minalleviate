import type { Metadata } from "next";
import { notFound } from "next/navigation";
import InnerConditionPage from "@/components/condition/InnerConditionPage";
import TreatmentPage from "@/components/treatment/TreatmentPage";
import ClinicPage from "@/components/location/ClinicPage";
import { innerConditions, innerBySlug } from "@/data/innerConditions";
import { treatments, treatmentBySub } from "@/data/treatments";
import { clinics, clinicByPath } from "@/data/clinics";

// Two-segment pages: sub-conditions under a condition hub
// (/knee-pain/knee-osteoarthritis), procedures under a treatment hub
// (/radiofrequency-ablation/cooled-radiofrequency-ablation), and the
// condition clinics under their branch (/dasarahalli/back-pain-clinic). The
// three slug namespaces don't overlap — a branch slug is never a condition or
// treatment hub. Only migrated pairs exist; anything else 404s.
export const dynamicParams = false;

export function generateStaticParams() {
  return [
    ...innerConditions.map((c) => ({ slug: c.parent, sub: c.slug })),
    ...treatments.filter((t) => t.kind === "inner").map((t) => ({ slug: t.parent!, sub: t.slug })),
    ...clinics.map((c) => ({ slug: c.area, sub: `${c.condition}-clinic` })),
  ];
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string; sub: string }>;
}): Promise<Metadata> {
  const { slug, sub } = await params;
  const data = innerBySlug(slug, sub) ?? treatmentBySub(slug, sub) ?? clinicByPath(slug, sub);
  if (!data) return {};
  return {
    title: data.metaTitle,
    description: data.metaDesc,
    alternates: { canonical: `/${slug}/${sub}/` },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string; sub: string }>;
}) {
  const { slug, sub } = await params;
  const condition = innerBySlug(slug, sub);
  if (condition) return <InnerConditionPage data={condition} />;

  const treatment = treatmentBySub(slug, sub);
  if (treatment) return <TreatmentPage data={treatment} />;

  const clinic = clinicByPath(slug, sub);
  if (clinic) return <ClinicPage clinic={clinic} />;

  notFound();
}
