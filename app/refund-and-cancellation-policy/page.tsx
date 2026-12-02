import type { Metadata } from "next";
import { site } from "@/data/site";
import LegalPage from "@/components/legal/LegalPage";

export const metadata: Metadata = {
  title: "Refund & Cancellation Policy | Alleviate Pain Clinic",
  description:
    "How Alleviate Pain Clinic handles appointment rescheduling, cancellations, no-shows and refunds.",
  robots: { index: true, follow: true },
};

export default function RefundPolicy() {
  return (
    <LegalPage title="Refund & Cancellation Policy" updated="21 July 2026">
      <h2>1. Scope of This Policy</h2>
      <p>
        This policy applies to appointment enquiries and bookings made through
        alleviatepainclinic.com, by phone, or by WhatsApp. Alleviate Pain Clinic does not process
        online payments through the Site; all consultation, procedure, and treatment fees are
        collected in person at the relevant clinic branch. As a result, this policy focuses on
        appointment rescheduling, cancellation, and no-show handling rather than online refunds.
      </p>

      <h2>2. Appointment Confirmation</h2>
      <p>
        Submitting an enquiry through the Site, by phone, or by WhatsApp is a request for an
        appointment and is not automatically confirmed. Our staff will contact you to confirm the
        date, time, branch, and consulting doctor. Please treat your appointment as confirmed only
        once you receive this confirmation from us.
      </p>

      <h2>3. Rescheduling and Cancellation by You</h2>
      <p>
        If you need to reschedule or cancel a confirmed appointment, please inform us as early as
        possible by calling your chosen branch or messaging us on WhatsApp, so that the slot can be
        offered to another patient. We recommend providing at least 24 hours&rsquo; notice where
        possible.
      </p>

      <h2>4. Rescheduling or Cancellation by the Clinic</h2>
      <p>
        On occasion, we may need to reschedule or cancel an appointment due to doctor availability,
        clinic operations, or other circumstances beyond our control. If this happens, we will
        contact you as soon as possible to offer an alternative appointment slot.
      </p>

      <h2>5. No-Show Policy</h2>
      <p>
        If you do not attend a confirmed appointment without prior notice, we may ask you to rebook
        for a later date, subject to availability. Repeated no-shows may affect the priority given to
        future booking requests.
      </p>

      <h2>6. Fees, Payments, and Refunds</h2>
      <p>
        As we do not collect payment through the Site, no online refund process applies to
        appointment bookings made here. Any consultation, procedure, or treatment fees paid in person
        at a clinic branch, and any refund of such fees, are governed by the billing and refund
        practices communicated to you directly by clinic front-desk staff at the time of payment.
        Please raise any billing or refund query directly with the branch where the payment was made.
      </p>

      <h2>7. Insurance and Cashless Claims</h2>
      <p>
        If your treatment involves a health insurance claim or a cashless arrangement with a
        third-party administrator (TPA), such claims are processed according to your insurer&rsquo;s
        or TPA&rsquo;s own policies and timelines, and are not handled through this Site. Please
        contact your insurer or TPA directly for claim-related refund or reimbursement queries, and
        our billing team at the relevant branch for supporting documentation.
      </p>

      <h2>8. Changes to This Policy</h2>
      <p>
        We may update this Refund &amp; Cancellation Policy from time to time. Updates will be posted
        on this page with a revised &ldquo;Last updated&rdquo; date.
      </p>

      <h2>9. Contact Us</h2>
      <p>For rescheduling, cancellations, or billing queries, please contact the relevant branch directly:</p>
      <ul>
        <li>
          Sadashiva Nagar: <a href="tel:+919900698441">+91 99006 98441</a>
        </li>
        <li>
          Indiranagar: <a href="tel:+918296757482">+91 82967 57482</a>
        </li>
        <li>
          T. Dasarahalli: <a href="tel:+918494973146">+91 84949 73146</a>
        </li>
        <li>
          Jayanagar: <a href="tel:+918023614888">080-2361 4888</a>
        </li>
        <li>
          Whitefield: <a href="tel:+918867261761">+91 88672 61761</a>
        </li>
        <li>
          General enquiries: <a href={site.phoneHref}>{site.phone}</a>
        </li>
      </ul>
    </LegalPage>
  );
}
