import Link from "next/link";

/**
 * The consent line under a lead form: who will contact the visitor, how, and
 * for what. The client asked for it under every form on 13 Oct 2026.
 *
 * The NMC advertising guidelines of 6 Oct 2026 (clause 7.6) apply the Digital
 * Personal Data Protection Act 2023 to the clinic's pages. Under that Act a
 * visitor has to know the purpose before the data is given. So the line sits
 * next to the submit button, in plain text, not behind a link.
 *
 * `className` sets the size and colour, so each form keeps its own type.
 */
export default function ConsentNote({ className = "" }: { className?: string }) {
  return (
    <p className={className}>
      By submitting, you agree that Alleviate Pain Clinic may contact you by phone call or WhatsApp about this
      enquiry. We use your details only for this purpose. See our{" "}
      <Link href="/privacy-policy/" className="underline underline-offset-2 hover:text-azure">
        Privacy Policy
      </Link>
      .
    </p>
  );
}
