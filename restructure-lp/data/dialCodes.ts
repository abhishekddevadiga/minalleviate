// Dial codes offered by the booking form, shared by the client field and the
// API validator so the two can never disagree.
//
// `digits` is the length(s) of the NATIONAL number, excluding the dial code.
// It is not 10 everywhere: UAE/Australia/Saudi are 9, and the Gulf states and
// Singapore are 8. Enforcing a flat 10 would silently reject genuine numbers
// from exactly the NRI patients this dropdown exists to serve.
export type DialCode = {
  code: string;
  /** Shown in the <select>, e.g. "IN +91". */
  label: string;
  /** Accepted national-number lengths. */
  digits: number[];
};

// India first — every clinic is in Bangalore.
export const DIAL_CODES: DialCode[] = [
  { code: "+91", label: "IN +91", digits: [10] },
  { code: "+971", label: "AE +971", digits: [9] },
  { code: "+1", label: "US +1", digits: [10] },
  { code: "+44", label: "UK +44", digits: [10] },
  { code: "+65", label: "SG +65", digits: [8] },
  { code: "+61", label: "AU +61", digits: [9] },
  { code: "+966", label: "SA +966", digits: [9] },
  { code: "+974", label: "QA +974", digits: [8] },
  { code: "+968", label: "OM +968", digits: [8] },
  { code: "+965", label: "KW +965", digits: [8] },
  { code: "+60", label: "MY +60", digits: [9, 10] },
];

export const DEFAULT_DIAL = "+91";

export function dialCodeFor(code: string): DialCode {
  return DIAL_CODES.find((d) => d.code === code) ?? DIAL_CODES[0];
}

/**
 * Turn whatever was typed or pasted into a bare national number.
 *
 * People paste "+91 98765 43210", "091 98765 43210" and "9876543210"
 * interchangeably. Stripping to digits and truncating is not enough — that
 * turns the first into "9198765432". The dial code has to be recognised and
 * removed, but only when there are digits to spare, so a genuine number that
 * happens to begin with the same digits as its dial code survives.
 */
export function stripDialCode(raw: string, code: string): string {
  const { digits } = dialCodeFor(code);
  const max = Math.max(...digits);
  const cc = code.replace("+", "");
  let d = raw.replace(/\D/g, "");

  if (d.length > max && d.startsWith(cc)) d = d.slice(cc.length);
  // Domestic Indian dialling prefix, e.g. 098765 43210.
  if (d.length > max && d.startsWith("0")) d = d.slice(1);

  return d;
}

/**
 * Input-field variant: additionally clamps to the country's max length so the
 * box cannot hold more than a valid number.
 *
 * Deliberately NOT used for validation. Clamping there would turn over-long
 * junk (a 15-digit spam number) into a well-formed one by silently discarding
 * the excess — the validator must see the full string and reject it.
 */
export function toNationalNumber(raw: string, code: string): string {
  const { digits } = dialCodeFor(code);
  return stripDialCode(raw, code).slice(0, Math.max(...digits));
}

// Longest first, so "+971..." matches AE before any shorter code that happens
// to share a prefix.
const BY_LENGTH_DESC = [...DIAL_CODES].sort((a, b) => b.code.length - a.code.length);

/**
 * Parse a typed/pasted value into { code, national }, switching the country
 * when the input clearly carries a different dial code.
 *
 * Someone on +1 who pastes "+91 98765 43210" means India; silently forcing it
 * into the US slot would store a wrong number. Detection is conservative:
 *
 *  - an explicit "+" is trusted, since the user stated the country;
 *  - without a "+", the country only changes when there are surplus digits AND
 *    the remainder is a valid length for that country. So "9198765432" typed
 *    under +1 stays a 10-digit US number rather than being re-read as +91.
 */
export function parsePhoneInput(
  raw: string,
  currentCode: string,
): { code: string; national: string } {
  const trimmed = raw.trim();
  const digits = trimmed.replace(/\D/g, "");
  const currentMax = Math.max(...dialCodeFor(currentCode).digits);

  const match = (requireValidLength: boolean) => {
    for (const c of BY_LENGTH_DESC) {
      const cc = c.code.slice(1);
      if (!digits.startsWith(cc)) continue;
      const rest = digits.slice(cc.length);
      const max = Math.max(...c.digits);
      if (requireValidLength ? c.digits.includes(rest.length) : rest.length <= max) {
        return { code: c.code, national: rest.slice(0, max) };
      }
    }
    return null;
  };

  if (trimmed.startsWith("+")) {
    const hit = match(false);
    if (hit) return hit;
  } else if (digits.length > currentMax) {
    const hit = match(true);
    if (hit) return hit;
  }

  return { code: currentCode, national: toNationalNumber(raw, currentCode) };
}

/**
 * What is wrong with `national` as a mobile number for `code`, in the words
 * the form shows under the field, or "" when nothing is. One reason at a
 * time, so the visitor knows what to change: a single "valid name and
 * 10-digit number" message left one looking for a fault in a number that
 * had 10 digits (2 Nov 2026). The API says the same, from the same function.
 */
export function phoneProblem(national: string, code: string): string {
  const { digits } = dialCodeFor(code);
  const hint = digits.length > 1 ? `${Math.min(...digits)}-${Math.max(...digits)}` : `${digits[0]}`;
  if (!national) return "Enter your mobile number.";
  if (!/^\d+$/.test(national)) return "Use digits only in the mobile number.";
  const an = /^(8|11|18)/.test(hint) ? "an" : "a";
  if (!digits.includes(national.length)) return `Enter ${an} ${hint}-digit mobile number. This one has ${national.length} digits.`;
  // Indian mobiles start 6-9; this is what rejects landlines and most junk.
  if (code === DEFAULT_DIAL && !/^[6-9]/.test(national)) return "An Indian mobile number starts with 6, 7, 8 or 9.";
  return "";
}

/** True when `national` is a plausible number for `code`. */
export const isValidNationalNumber = (national: string, code: string): boolean => !phoneProblem(national, code);

/** The phone field's `pattern`: the same rules as `phoneProblem`, for the browser to check first. */
export const phonePattern = (code: string): string => {
  const { digits } = dialCodeFor(code);
  const len = `{${Math.min(...digits)},${Math.max(...digits)}}`;
  return code === DEFAULT_DIAL ? `[6-9]\\d{${digits[0] - 1}}` : `\\d${len}`;
};
