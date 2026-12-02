import type { Metadata } from "next";
import { site } from "@/data/site";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Terms & Conditions | Alleviate Pain Clinic",
  description: "The terms governing your use of the Alleviate Pain Clinic website.",
  robots: { index: true, follow: true },
};

export default function Terms() {
  return (
    <LegalPage title="Terms & Conditions" updated="21 July 2026">
      <h2>1. Acceptance of Terms</h2>
      <p>
        These Terms &amp; Conditions (&ldquo;Terms&rdquo;) govern your access to and use of
        alleviatepainclinic.com (the &ldquo;Site&rdquo;), operated by Alleviate Pain Clinic
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;). By accessing or using the Site,
        including submitting an appointment enquiry, you agree to these Terms. If you do not agree,
        please do not use the Site.
      </p>

      <h2>2. About Alleviate Pain Clinic</h2>
      <p>
        Alleviate Pain Clinic is a non-surgical interventional pain management clinic with branches
        in Whitefield, Indiranagar, Jayanagar, Sadashiva Nagar, and T. Dasarahalli in Bengaluru. The
        Site provides general information about the conditions we treat, our treatments, our team,
        and a way to submit appointment enquiries.
      </p>

      <h2>3. Not Medical Advice</h2>
      <p>
        Content on the Site, including descriptions of conditions, treatments, blog articles, and
        videos, is provided for general informational purposes only and does not constitute medical
        advice, diagnosis, or treatment. It is not a substitute for an in-person consultation with a
        qualified doctor. No doctor-patient relationship is created by browsing the Site or
        submitting an enquiry form; such a relationship begins only once you have an in-person or
        otherwise formally scheduled consultation with one of our clinicians.
      </p>
      <p>
        Always seek the advice of a qualified physician regarding any medical condition or
        treatment, and never disregard professional medical advice or delay seeking it because of
        something you have read on this Site. If you believe you are experiencing a medical
        emergency, contact your local emergency services immediately rather than relying on this
        Site.
      </p>

      <h2>4. Appointment Enquiries</h2>
      <p>
        Submitting the appointment enquiry form, or contacting us by phone or WhatsApp, is a request
        for an appointment and does not itself confirm a scheduled consultation. Appointments are
        confirmed only once our staff contact you to verify the date, time, and branch. We do not
        process online payments through the Site; any consultation, procedure, or treatment fees are
        handled directly at the relevant clinic branch.
      </p>

      <h2>5. Use of the Site</h2>
      <p>You agree to use the Site only for lawful purposes and agree not to:</p>
      <ul>
        <li>Submit false, misleading, or fraudulent information through our enquiry form</li>
        <li>Attempt to gain unauthorised access to the Site, its systems, or related networks</li>
        <li>
          Use automated means (bots, scrapers) to access or extract content from the Site without our
          prior written consent
        </li>
        <li>Use the Site to transmit harmful code or interfere with its normal operation</li>
      </ul>

      <h2>6. Intellectual Property</h2>
      <p>
        All content on the Site, including text, graphics, logos, images, videos, and the
        &ldquo;Alleviate Pain Clinic&rdquo; name and branding, is owned by or licensed to us and is
        protected by applicable intellectual property laws. You may view and print Site content for
        personal, non-commercial use only, and may not reproduce, distribute, or create derivative
        works from it without our prior written permission.
      </p>

      <h2>7. Testimonials and Results</h2>
      <p>
        Testimonials and patient stories featured on the Site reflect individual experiences and
        opinions. Results and outcomes vary from person to person depending on individual health
        conditions, and past results shown or described on the Site do not guarantee similar results
        for you.
      </p>

      <h2>8. Third-Party Links and Embedded Content</h2>
      <p>
        The Site may contain links to third-party websites or embedded content, such as YouTube
        videos or social media profiles, that we do not control. We are not responsible for the
        content, accuracy, or practices of third-party sites, and inclusion of a link does not imply
        our endorsement.
      </p>

      <h2>9. Limitation of Liability</h2>
      <p>
        To the fullest extent permitted by applicable law, Alleviate Pain Clinic shall not be liable
        for any indirect, incidental, or consequential loss or damage arising from your use of, or
        inability to use, the Site, or reliance on information contained on it. Nothing in these
        Terms limits our liability for matters that cannot legally be excluded, including liability
        arising from clinical care provided directly by our clinicians, which is separately governed
        by applicable healthcare laws and professional standards.
      </p>

      <h2>10. Indemnity</h2>
      <p>
        You agree to indemnify and hold Alleviate Pain Clinic harmless from any claims, losses, or
        damages arising from your misuse of the Site or violation of these Terms.
      </p>

      <h2>11. Governing Law and Jurisdiction</h2>
      <p>
        These Terms are governed by the laws of India. Subject to applicable law, the courts at
        Bengaluru, Karnataka shall have exclusive jurisdiction over any disputes arising out of or
        relating to these Terms or your use of the Site.
      </p>

      <h2>12. Changes to These Terms</h2>
      <p>
        We may update these Terms from time to time. Updates will be posted on this page with a
        revised &ldquo;Last updated&rdquo; date. Continued use of the Site after changes are posted
        constitutes acceptance of the updated Terms.
      </p>

      <h2>13. Contact Us</h2>
      <p>
        Alleviate Pain Clinic
        <br />
        Website: alleviatepainclinic.com
        <br />
        Phone: <a href={site.phoneHref}>{site.phone}</a>
      </p>
    </LegalPage>
  );
}
