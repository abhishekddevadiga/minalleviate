import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { site } from "@/data/site";

export const metadata: Metadata = {
  title: "Privacy Policy | Alleviate Pain Clinic",
  description: "How Alleviate Pain Clinic collects, uses and protects your personal information.",
  robots: { index: true, follow: true },
};

export default function PrivacyPolicy() {
  return (
    <LegalPage title="Privacy Policy" updated="21 July 2026">
      <h2>1. Introduction</h2>
      <p>
        Alleviate Pain Clinic (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or &ldquo;our&rdquo;) operates a
        non-surgical interventional pain management clinic with branches in Whitefield, Indiranagar,
        Jayanagar, Sadashiva Nagar, and T. Dasarahalli in Bengaluru, and the website
        alleviatepainclinic.com (the &ldquo;Site&rdquo;). This Privacy Policy explains what personal
        information we collect, how we use and protect it, and the choices and rights you have.
      </p>
      <p>
        This policy should be read alongside our <Link href="/cookie-policy/">Cookie Policy</Link>,
        which covers cookies and tracking technologies in more detail, and our{" "}
        <Link href="/terms-and-conditions/">Terms &amp; Conditions</Link>.
      </p>

      <h2>2. Information We Collect</h2>
      <h3>2.1 Information You Provide Directly</h3>
      <ul>
        <li>
          Full name, phone number, email address, and preferred branch when you submit an appointment
          enquiry form
        </li>
        <li>
          Any details you choose to share in the &ldquo;Message&rdquo; field, which may include a
          description of your symptoms or condition
        </li>
        <li>Information you share when you contact us by phone, WhatsApp, or email</li>
      </ul>
      <h3>2.2 Information Collected Automatically</h3>
      <p>
        When you use the Site, we automatically collect certain information through cookies and
        similar technologies, including your IP address, browser and device type, pages visited, and
        how you arrived at the Site (for example, from a search engine or an ad campaign). Full
        details of the specific cookies and tools used, including Google Tag Manager, Google
        Analytics, advertising pixels, call tracking, and heatmap tools, are set out in our{" "}
        <Link href="/cookie-policy/">Cookie Policy</Link>.
      </p>
      <h3>2.3 Information We Do Not Collect Through the Site</h3>
      <p>
        We do not collect payment or financial information through the Site, as we do not process
        online payments. Any payment for consultations, procedures, or treatments is handled directly
        at our clinics.
      </p>

      <h2>3. How We Use Your Information</h2>
      <ul>
        <li>To respond to your appointment enquiry and confirm, reschedule, or manage appointments</li>
        <li>
          To contact you by call, SMS, email, or WhatsApp about your enquiry or our services, where
          you have given consent
        </li>
        <li>To provide information about the conditions and treatments you have shown interest in</li>
        <li>
          To improve our Site, content, and services through analytics, SEO, and conversion-rate
          optimisation
        </li>
        <li>
          To run and measure advertising campaigns and remarketing, where cookies are consented to
        </li>
        <li>To comply with applicable legal, regulatory, and healthcare record-keeping obligations</li>
      </ul>

      <h2>4. Health-Related Information</h2>
      <p>
        Details you voluntarily share about your symptoms or condition through the enquiry form or in
        communication with us are treated as sensitive personal data. We use such information only to
        understand and respond to your enquiry and to prepare for your consultation, and we do not
        use it for advertising targeting or share it with advertising partners. Access to this
        information is restricted to relevant clinical and administrative staff involved in your care
        or enquiry.
      </p>

      <h2>5. Marketing Communications and Consent</h2>
      <p>
        When you submit our appointment enquiry form, you are asked to separately confirm your
        consent for us to contact you by call, SMS, email, or WhatsApp about our products, services,
        and offers, including where you are registered under the National Do Not Call (NDNC) registry
        or a similar Do Not Disturb (DND) preference. This consent is optional and separate from
        submitting the enquiry itself, and you can withdraw it at any time by contacting us using the
        details in Section 12.
      </p>

      <h2>6. How We Share Information</h2>
      <ul>
        <li>
          With clinical and administrative staff at the relevant branch, to manage and respond to
          your enquiry or appointment
        </li>
        <li>
          With service providers who support our website, analytics, advertising, call tracking, and
          messaging functions (see our <Link href="/cookie-policy/">Cookie Policy</Link> for the
          categories of tools used)
        </li>
        <li>
          Where required by law, regulation, or a valid request from a government or judicial
          authority
        </li>
      </ul>
      <p>We do not sell your personal information to third parties.</p>

      <h2>7. International Data Transfers</h2>
      <p>
        Some third-party service providers we use, including Google and Meta, may process data on
        servers located outside India. Where this occurs, those providers are responsible for
        maintaining appropriate safeguards under their own privacy policies and applicable law.
      </p>

      <h2>8. Data Retention</h2>
      <p>
        We retain enquiry and appointment information for as long as needed to respond to your
        enquiry, provide care, and meet our legal, clinical record-keeping, and accounting
        obligations, after which it is securely deleted or anonymised, unless a longer retention
        period is required by applicable healthcare or other law.
      </p>

      <h2>9. Data Security</h2>
      <p>
        We use reasonable technical and organisational measures to protect personal information from
        unauthorised access, alteration, disclosure, or destruction, consistent with the Information
        Technology (Reasonable Security Practices and Procedures and Sensitive Personal Data or
        Information) Rules, 2011. No method of transmission or storage is completely secure, and we
        cannot guarantee absolute security.
      </p>

      <h2>10. Your Rights</h2>
      <p>
        Under the Digital Personal Data Protection Act, 2023 (DPDP Act) and applicable law, you may
        have the right to:
      </p>
      <ul>
        <li>Access the personal information we hold about you</li>
        <li>Request correction of inaccurate or incomplete information</li>
        <li>
          Request erasure of your personal information, subject to our legal and clinical
          record-keeping obligations
        </li>
        <li>Withdraw consent for marketing communications or non-essential cookies at any time</li>
        <li>Raise a grievance regarding how we handle your personal information</li>
      </ul>
      <p>
        To exercise any of these rights, please contact our Grievance Officer using the details in
        Section 12.
      </p>

      <h2>11. Children&rsquo;s Privacy</h2>
      <p>
        Our services are intended for adults seeking pain management care, or for adults enquiring on
        behalf of a dependant, including minors under their care. We do not knowingly collect
        personal information directly from children through the Site for marketing purposes.
      </p>

      <h2>12. Grievance Officer and Contact Details</h2>
      <p>
        If you have questions, requests, or complaints about this Privacy Policy or our handling of
        your personal information, please contact:
      </p>
      <p>
        Grievance Officer
        <br />
        Alleviate Pain Clinic
        <br />
        Phone: <a href={site.phoneHref}>{site.phone}</a>
        <br />
        Branches: Whitefield, Indiranagar, Jayanagar, Sadashiva Nagar, T. Dasarahalli - Bengaluru,
        Karnataka, India
      </p>

      <h2>13. Changes to This Policy</h2>
      <p>
        We may update this Privacy Policy from time to time. Updates will be posted on this page with
        a revised &ldquo;Last updated&rdquo; date. We encourage you to review this policy
        periodically.
      </p>
    </LegalPage>
  );
}
