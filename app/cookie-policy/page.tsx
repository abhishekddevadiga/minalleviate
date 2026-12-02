import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Cookie Policy | Alleviate Pain Clinic",
  description: "How and why Alleviate Pain Clinic uses cookies on this website.",
  robots: { index: true, follow: true },
};

export default function CookiePolicy() {
  return (
    <LegalPage title="Cookie Policy" updated="21 July 2026">
      <h2>1. Introduction</h2>
      <p>
        This Cookie Policy explains how Alleviate Pain Clinic (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or
        &ldquo;our&rdquo;), a non-surgical interventional pain management clinic with branches in
        Whitefield, Indiranagar, Jayanagar, Sadashiva Nagar, and T. Dasarahalli in Bengaluru, uses
        cookies and similar tracking technologies on our website at alleviatepainclinic.com (the
        &ldquo;Site&rdquo;).
      </p>
      <p>
        We run search engine optimisation (SEO), paid performance marketing, analytics, and
        conversion-tracking activities on the Site. This policy is written to cover the full range of
        tools this involves, including Google Tag Manager, analytics tags, advertising pixels,
        remarketing, call tracking, and on-page behaviour analytics, so that our use of cookies is
        transparent regardless of which specific tools are active at a given time.
      </p>
      <p>
        This policy should be read together with our <Link href="/privacy-policy/">Privacy Policy</Link>,
        which explains more generally how we collect, use, and protect your personal information,
        including information you share when submitting an appointment enquiry.
      </p>

      <h2>2. What Are Cookies</h2>
      <p>
        Cookies are small text files placed on your device (computer, tablet, or mobile) when you
        visit a website. They are widely used to make websites function, function more efficiently,
        and to provide information to the owners of the site.
      </p>
      <p>
        In addition to cookies, we may use related technologies such as web beacons, tracking pixels,
        tags, device fingerprinting signals, and local/session storage, which work in a similar way.
        For simplicity, this policy refers to all of these technologies as &ldquo;cookies.&rdquo;
      </p>

      <h2>3. How We Use Google Tag Manager</h2>
      <p>
        Our Site uses Google Tag Manager (GTM), a tag management system. GTM itself is a container:
        it does not directly collect personal information or set cookies on its own, but it is used
        to deploy and manage the analytics, advertising, call-tracking, and heatmap tags described in
        this policy. Because tags are managed through GTM, the specific third-party tools active on
        the Site may change over time as our marketing and analytics needs evolve; this policy is
        intended to cover the categories of tools we use rather than an exhaustive fixed list, and we
        will keep the categories and examples below updated as our tag configuration changes.
      </p>

      <h2>4. Types of Cookies We Use</h2>
      <p>
        Categories of cookies and tracking technologies in use, or that may be activated, on our Site
        include:
      </p>
      <div className="overflow-x-auto">
        <table>
          <thead>
            <tr>
              <th>Cookie Category</th>
              <th>Purpose</th>
              <th>Examples of Tools / Cookies</th>
              <th>Duration</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Strictly Necessary</td>
              <td>
                Core site functionality: page navigation, page caching, submitting the appointment
                enquiry form, remembering branch selection and cookie consent choices, and basic
                security/anti-fraud checks.
              </td>
              <td>WordPress/WP Rocket cache cookies, session cookies, consent-state cookie</td>
              <td>Session to 1 year</td>
            </tr>
            <tr>
              <td>Analytics &amp; SEO Measurement</td>
              <td>
                Understand how visitors find and use the Site (traffic sources, landing pages,
                on-site behaviour, search performance) to improve content and organic visibility.
              </td>
              <td>
                Google Analytics (_ga, _gid, _gat), Google Search Console (no visitor cookie;
                site-verification only)
              </td>
              <td>Up to 2 years</td>
            </tr>
            <tr>
              <td>Advertising &amp; Remarketing</td>
              <td>
                Deliver and measure paid campaigns (Google Ads, Meta Ads) for our clinics/treatments
                and build remarketing/lookalike audiences from Site visitors.
              </td>
              <td>
                Google Ads (_gcl_au, IDE, Gclid), Meta/Facebook Pixel (_fbp, fr), LinkedIn Insight
                Tag
              </td>
              <td>Up to 2 years</td>
            </tr>
            <tr>
              <td>Conversion &amp; Call Tracking</td>
              <td>
                Attribute enquiries and phone calls to the marketing channel or campaign that
                generated them, using dynamic phone number insertion.
              </td>
              <td>Call-tracking cookies (e.g. CallRail, Exotel, Ozonetel, Knowlarity, or similar)</td>
              <td>Up to 1 year</td>
            </tr>
            <tr>
              <td>Heatmaps &amp; Session Recording</td>
              <td>
                Understand on-page behaviour (scrolling, clicks, form drop-off) for conversion-rate
                optimisation of clinic and treatment pages.
              </td>
              <td>Microsoft Clarity, Hotjar, or similar session-analytics cookies</td>
              <td>Up to 1 year</td>
            </tr>
            <tr>
              <td>Social Media &amp; Embedded Video</td>
              <td>
                Set when embedded content loads, such as YouTube patient-story/educational videos, or
                when you use follow/share links to Instagram, Facebook, LinkedIn, or Twitter/X.
              </td>
              <td>YouTube player cookies (YSC, VISITOR_INFO1_LIVE), social platform cookies</td>
              <td>Session to 2 years</td>
            </tr>
            <tr>
              <td>Chat &amp; Messaging</td>
              <td>Enable the WhatsApp click-to-chat button so you can message our clinic directly.</td>
              <td>WhatsApp/web.whatsapp.com session cookies</td>
              <td>Session</td>
            </tr>
          </tbody>
        </table>
      </div>

      <h3>4.1 Strictly Necessary Cookies</h3>
      <p>
        Essential for the Site to function and cannot be switched off. They support page caching,
        submission of the appointment enquiry form, remembering your branch selection and cookie
        consent choices, and basic security checks. Blocking these may prevent appointment booking
        from working.
      </p>

      <h3>4.2 Analytics and SEO Measurement Cookies</h3>
      <p>
        Google Analytics, deployed through GTM, helps us understand which pages and treatments
        visitors are most interested in and how they arrive at our Site (including from organic
        search), so we can improve content, structure, and search visibility. Information collected
        is generally aggregated and does not directly identify you.
      </p>

      <h3>4.3 Advertising and Remarketing Cookies</h3>
      <p>
        Google Ads and Meta/Facebook cookies allow us to run and measure paid campaigns for our
        clinics and treatments, and to show you relevant ads based on your prior visits to our Site
        (remarketing) both on our Site and elsewhere.
      </p>

      <h3>4.4 Conversion and Call Tracking Cookies</h3>
      <p>
        Where we use call-tracking technology, a unique phone number may be displayed to you
        depending on how you arrived at the Site (for example, from a specific ad campaign). This
        allows us to measure which marketing channels generate phone enquiries. Associated cookies
        link your Site visit to that displayed number for attribution purposes.
      </p>

      <h3>4.5 Heatmap and Session Recording Cookies</h3>
      <p>
        Tools such as Microsoft Clarity or Hotjar may record anonymised or pseudonymised interaction
        data (mouse movement, clicks, scroll depth, and page-level session recordings) to help us
        identify usability issues and improve conversion of enquiry forms. These tools are generally
        configured to mask sensitive form fields and do not knowingly capture full personal or health
        information you type into forms.
      </p>

      <h3>4.6 Social Media and Embedded Video Cookies</h3>
      <p>
        Our Site embeds YouTube videos (including patient stories and educational content) and links
        to our Instagram, Facebook, LinkedIn, and Twitter/X profiles. These third parties may set
        their own cookies when their content loads or when you interact with share/follow buttons.
      </p>

      <h3>4.7 Chat and Messaging Cookies</h3>
      <p>Our WhatsApp click-to-chat button sets cookies from WhatsApp/web.whatsapp.com when used.</p>

      <h2>5. Third-Party Providers</h2>
      <p>
        Cookies on our Site may be placed by the following categories of third-party services. We do
        not control these third parties&rsquo; cookies or how they use collected information, and we
        encourage you to review their own privacy and cookie policies:
      </p>
      <ul>
        <li>
          Google (Analytics, Tag Manager, Ads, Search Console, YouTube):{" "}
          <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
            policies.google.com/privacy
          </a>
        </li>
        <li>
          Meta/Facebook and WhatsApp:{" "}
          <a href="https://www.facebook.com/privacy/policy" target="_blank" rel="noopener noreferrer">
            facebook.com/privacy/policy
          </a>{" "}
          and{" "}
          <a
            href="https://www.whatsapp.com/legal/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            whatsapp.com/legal/privacy-policy
          </a>
        </li>
        <li>
          LinkedIn:{" "}
          <a
            href="https://www.linkedin.com/legal/privacy-policy"
            target="_blank"
            rel="noopener noreferrer"
          >
            linkedin.com/legal/privacy-policy
          </a>
        </li>
        <li>
          Microsoft (Clarity), if enabled:{" "}
          <a
            href="https://privacy.microsoft.com/privacystatement"
            target="_blank"
            rel="noopener noreferrer"
          >
            privacy.microsoft.com/privacystatement
          </a>
        </li>
        <li>
          Hotjar, if enabled:{" "}
          <a
            href="https://www.hotjar.com/legal/policies/privacy"
            target="_blank"
            rel="noopener noreferrer"
          >
            hotjar.com/legal/policies/privacy
          </a>
        </li>
        <li>
          Call-tracking providers (e.g. Exotel, Ozonetel, Knowlarity, CallRail), if enabled: see the
          relevant provider&rsquo;s published privacy policy
        </li>
      </ul>

      <h2>6. Legal Basis and Regulatory Framework</h2>
      <p>
        We process cookie-related data in line with India&rsquo;s Digital Personal Data Protection
        Act, 2023 (DPDP Act) and the Information Technology (Reasonable Security Practices and
        Procedures and Sensitive Personal Data or Information) Rules, 2011. Where required, we rely
        on your consent as the basis for setting non-essential cookies (analytics, advertising, call
        tracking, heatmaps, social/video, and chat), and on legitimate interest or contractual
        necessity for strictly necessary cookies.
      </p>
      <p>
        If visitors access the Site from the European Economic Area (EEA), UK, or other jurisdictions
        with their own data protection laws (such as the GDPR), we aim to apply an equivalent consent
        standard to those visitors as well. As a healthcare provider, we treat data collected through
        cookies about your interest in specific conditions or treatments with additional care,
        consistent with the sensitivity of health-related information.
      </p>

      <h2>7. Consent Management</h2>
      <p>
        When you first visit our Site, a cookie consent banner allows you to accept or reject
        non-essential cookies by category (analytics, advertising, conversion/call tracking,
        heatmaps, social/video, and chat). Strictly necessary cookies are always active, as the Site
        cannot function without them.
      </p>
      <p>
        Non-essential cookies and tags should not fire until you have given consent through the
        banner. If Google Consent Mode is implemented alongside Google Tag Manager, Google&rsquo;s
        tags will adjust their behaviour based on the consent status you select, rather than firing
        at full capacity by default.
      </p>
      <p>
        You can withdraw or change your consent at any time using the cookie preferences link in our
        Site footer, or by clearing cookies through your browser settings.
      </p>

      <h2>8. International Data Transfers</h2>
      <p>
        Some of the third-party providers listed in Section 5, including Google and Meta, may process
        cookie data on servers located outside India. Where this occurs, those providers are
        responsible for maintaining appropriate safeguards for cross-border data transfers under
        their own privacy policies and applicable law. We select providers that publish their own
        data transfer and security commitments, and we encourage you to review these directly.
      </p>

      <h2>9. How Long Do Cookies Last</h2>
      <p>
        Session cookies are deleted once you close your browser. Persistent cookies remain on your
        device for a set period, generally ranging from a few hours up to two years depending on the
        cookie, or until you delete them manually. Specific durations are listed in the table in
        Section 4.
      </p>

      <h2>10. Your Cookie Choices</h2>
      <p>You can manage cookies at any time by:</p>
      <ul>
        <li>Using the cookie preferences link in our Site footer</li>
        <li>Adjusting your browser settings to block or delete cookies (instructions vary by browser)</li>
        <li>
          Opting out of interest-based advertising via industry tools such as{" "}
          <a href="https://www.youronlinechoices.com" target="_blank" rel="noopener noreferrer">
            youronlinechoices.com
          </a>{" "}
          or{" "}
          <a href="https://optout.aboutads.info" target="_blank" rel="noopener noreferrer">
            optout.aboutads.info
          </a>
        </li>
        <li>
          Using Google Analytics&rsquo; opt-out browser add-on at{" "}
          <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer">
            tools.google.com/dlpage/gaoptout
          </a>
        </li>
      </ul>
      <p>
        Blocking or deleting strictly necessary cookies may affect Site functionality, including
        appointment booking.
      </p>
      <p>
        Separately, when you submit our appointment enquiry form, we ask for your explicit consent to
        contact you by call, SMS, email, or WhatsApp about our services, including where you are
        registered under DND/NDNC. That consent governs how we contact you directly and is managed
        through our <Link href="/privacy-policy/">Privacy Policy</Link> and consent records, not
        through cookie settings.
      </p>

      <h2>11. Do Not Track Signals</h2>
      <p>
        Some browsers offer a &ldquo;Do Not Track&rdquo; (DNT) signal. As there is no
        industry-standard approach to responding to DNT signals, our Site does not currently respond
        to them. We will update this policy if that changes.
      </p>

      <h2>12. Health Information and Cookies</h2>
      <p>
        As a healthcare provider, we are mindful that visitors may be seeking sensitive
        health-related information, such as pages about specific pain conditions or treatments. We do
        not use cookies to directly collect or infer your specific health conditions, and we do not
        knowingly share health-related browsing behaviour with advertising partners in a way that
        identifies you personally. Where heatmap or session-recording tools are used, sensitive form
        fields are configured to be masked. If you have concerns about privacy while browsing, you
        may use your browser&rsquo;s private/incognito mode or adjust cookie settings as described in
        Section 10.
      </p>

      <h2>13. Children&rsquo;s Privacy</h2>
      <p>
        Our Site and services are intended for adults seeking pain management care, or for adults
        enquiring on behalf of a dependant. We do not knowingly use cookies to target advertising
        specifically at children.
      </p>

      <h2>14. Changes to This Policy</h2>
      <p>
        We may update this Cookie Policy from time to time to reflect changes in the cookies and tags
        we use (including as our SEO, performance marketing, and analytics tools evolve) or for other
        operational, legal, or regulatory reasons. Updates will be posted on this page with a revised
        &ldquo;Last updated&rdquo; date. We encourage you to review this policy periodically.
      </p>

      <h2>15. Contact Us</h2>
      <p>
        If you have questions about our use of cookies or this Cookie Policy, please contact us at:
      </p>
      <p>
        Alleviate Pain Clinic
        <br />
        Website: alleviatepainclinic.com
        <br />
        Phone (general enquiries): <a href="tel:+918025256878">080-25256878</a>
        <br />
        Branches: Whitefield, Indiranagar, Jayanagar, Sadashiva Nagar, T. Dasarahalli - Bengaluru,
        Karnataka, India
      </p>
    </LegalPage>
  );
}
