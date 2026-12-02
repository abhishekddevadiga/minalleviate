import type { Metadata } from "next";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Medical Disclaimer | Alleviate Pain Clinic",
  description: "Important information about the medical content on the Alleviate Pain Clinic website.",
  robots: { index: true, follow: true },
};

export default function Disclaimer() {
  return (
    <LegalPage title="Medical Disclaimer" updated="18 July 2026">
      <p>
        The information provided on the Alleviate Pain Clinic website is for general educational and
        informational purposes only. It is not intended as, and should not be relied upon as,
        medical advice.
      </p>

      <h2>Not a substitute for professional care</h2>
      <p>
        Always seek the advice of a qualified doctor or healthcare provider with any questions you
        have about a medical condition. Never disregard professional medical advice or delay seeking
        it because of something you have read on this website.
      </p>

      <h2>No doctor-patient relationship</h2>
      <p>
        Reading this website, or contacting us through it, does not create a doctor-patient
        relationship. That relationship begins only after a formal consultation and assessment at
        one of our clinics.
      </p>

      <h2>Individual results vary</h2>
      <p>
        Treatment outcomes described on this site reflect individual cases and are not a guarantee of
        any particular result. Your suitability for any treatment can only be determined after a
        proper clinical evaluation.
      </p>

      <h2>In an emergency</h2>
      <p>
        If you are experiencing a medical emergency, call your local emergency number or go to the
        nearest emergency department immediately. Do not use this website to seek urgent care.
      </p>
    </LegalPage>
  );
}
