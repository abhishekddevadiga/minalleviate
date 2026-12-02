import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import MobileCTABar from "@/components/ui/MobileCTABar";
import { mainNav } from "@/data/nav";
import { homeLanes } from "@/data/conversion";

// Shared shell for the static legal pages. Content is a sensible template —
// ponytail: have the client's legal counsel review before relying on it.
export default function LegalPage({
  title,
  updated,
  children,
}: {
  title: string;
  updated: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <div className="w-full [overflow-x:clip] max-[900px]:pb-[60px]">
        <Header nav={mainNav} activeLabel="" lanes={homeLanes} topVariant="home" />
        <main className="bg-cream">
          <div className="mx-auto max-w-[820px] px-6 py-14 max-[600px]:py-9">
            <h1 className="text-[36px] font-extrabold leading-[1.15] text-azure max-[600px]:text-[27px]">{title}</h1>
            <p className="mt-2 text-[13.5px] text-muted">Last updated: {updated}</p>
            <div className="legal-body mt-8">{children}</div>
          </div>
        </main>
        <Footer />
      </div>
      <MobileCTABar lanes={homeLanes} />
    </>
  );
}
