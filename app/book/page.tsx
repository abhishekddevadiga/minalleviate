import type { Metadata } from "next";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import BookingForm from "@/components/ui/BookingForm";
import Stars from "@/components/ui/Stars";
import { mainNav } from "@/data/nav";
import { bookLanes } from "@/data/conversion";
import { conditionPages, concernOptions } from "@/data/conditionPages";

export const metadata: Metadata = {
  title: "Request a Callback | Alleviate Pain Clinic",
  description:
    "Share a few details and our pain specialists will call you back to arrange your non-surgical consultation at any of our 5 Bangalore clinics.",
};

export default async function BookPage({
  searchParams,
}: {
  searchParams: Promise<{ condition?: string }>;
}) {
  const { condition } = await searchParams;
  const concernDefault =
    (condition && conditionPages[condition]?.concernDefault) || concernOptions[0];

  return (
    <>
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="" lanes={bookLanes} topVariant="home" />
        <main className="min-h-[60vh] bg-cream">
          <section className="mx-auto max-w-[560px] px-6 py-[56px]">
            <div className="mb-7 text-center">
              <h1 className="text-[32px] font-extrabold text-azure max-[600px]:text-[26px]">
                Book Your Consultation
              </h1>
              <div className="mt-3 inline-flex items-center gap-2 text-[14px] text-muted">
                <Stars size={15} color="#3a8191" />
                <span>
                  <strong className="text-azure">4.8/5</strong> · 5 clinics across Bangalore
                </span>
              </div>
            </div>
            <BookingForm concernDefault={concernDefault} />
          </section>
        </main>
        <Footer />
      </div>
      <MobileCTABar lanes={bookLanes} />
    </>
  );
}
