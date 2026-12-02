import type { Metadata } from "next";
import ThankYouActions from "./ThankYouActions";

export const metadata: Metadata = {
  title: "Thank You - Alleviate Pain Clinic",
  robots: { index: false, follow: false },
};

/**
 * Post-submission landing spot. The booking form redirects here so there's a
 * clean conversion URL (the natural place to fire a Google Ads conversion tag)
 * and a self-contained "you're done" moment before returning to the page.
 */
export default function ThankYouPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-azure px-6 py-16 text-center text-white">
      <div className="max-w-[520px]">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-lime text-azure">
          <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        </div>
        <h1 className="mt-7 text-[34px] font-extrabold tracking-[-.6px] max-[600px]:text-[27px]">
          Thank you - we&apos;ve got your request
        </h1>
        <p className="mt-4 text-[17px] leading-[1.7] text-[#c9d8dc]">
          Our team will call you back shortly to arrange your consultation. Please keep your
          phone handy.
        </p>
        <ThankYouActions />
      </div>
    </main>
  );
}
