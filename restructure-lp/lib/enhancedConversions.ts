// Enhanced Conversions for Google Ads.
//
// Ads matches a conversion back to the click using the email/phone the user
// entered. Values must be normalised, then SHA-256 hashed, before they leave
// the browser.
//
// We hash here rather than pushing raw email/phone into the dataLayer and
// letting GTM do it. Both are supported by Google, but the dataLayer is
// readable by every other tag and extension on the page, and this is patient
// contact data on a medical site. Hashing first means the plaintext never
// leaves the form.
//
// The hashed keys below are the names Google Ads expects.

/** Google's normalisation: trim + lowercase. */
function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

/**
 * E.164: "+" then country code and national number, digits only.
 * Ads rejects anything else, so a bare 10-digit number will not match.
 */
function normalizePhoneE164(dialCode: string, national: string): string {
  const cc = dialCode.replace(/\D/g, "");
  const n = national.replace(/\D/g, "");
  return cc && n ? `+${cc}${n}` : "";
}

async function sha256Hex(value: string): Promise<string> {
  const bytes = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export type HashedUserData = {
  sha256_email_address?: string;
  sha256_phone_number?: string;
};

/**
 * Hashed user data for the Ads conversion tag. Returns only the fields that
 * were actually provided — email is optional on this form.
 *
 * Never throws: crypto.subtle is unavailable on insecure origins, and a failed
 * hash must not block a booking from being submitted.
 */
export async function hashedUserData(input: {
  email?: string;
  dialCode?: string;
  phone?: string;
}): Promise<HashedUserData> {
  const out: HashedUserData = {};
  try {
    if (typeof crypto === "undefined" || !crypto.subtle) return out;

    const email = normalizeEmail(input.email ?? "");
    if (email.includes("@")) out.sha256_email_address = await sha256Hex(email);

    const phone = normalizePhoneE164(input.dialCode ?? "", input.phone ?? "");
    if (phone.length > 5) out.sha256_phone_number = await sha256Hex(phone);
  } catch {
    /* analytics must never break the booking */
  }
  return out;
}
