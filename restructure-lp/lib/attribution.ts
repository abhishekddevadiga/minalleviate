// First- & last-touch attribution (Playbook §6.6, §9.1). Captures UTMs and ad
// click IDs on landing, persists them across cross-page navigation, and hands
// them to the booking payload so every lead carries its source — and so a
// "showed appointment" can later be uploaded as an offline conversion mapped
// to gclid/fbclid.

const KEY = "apc_attribution";

const UTM_KEYS = [
  "utm_source",
  "utm_medium",
  "utm_campaign",
  "utm_term",
  "utm_content",
  "gclid",
  "fbclid",
  // Google Ads ValueTrack. The WordPress campaign landing pages carried these
  // into every lead as hidden Contact Form 7 fields, and the sales team reports
  // on them, so the rebuilt pages must not quietly drop them. `gbraid`/`wbraid`
  // are the iOS/privacy-safe click IDs Google sends when `gclid` is withheld —
  // without them those clicks look like direct traffic.
  "gbraid",
  "wbraid",
  "gad_source",
  "gad_campaignid",
  "campaign_id",
  "campaign",
  "ad_campaign_name",
  "ad_group_name",
  "adgroup",
  "ad_grp_id",
  "adgroupid",
  "ad_group_id",
  "ad_id",
  "creative",
  "ad_network",
  "network",
  "click_type",
  "clicktype",
  "device_type",
  "device",
  "keyword",
  "keyword_id",
  "targetid",
  "matchtype",
] as const;

export type Attribution = {
  first_seen?: string;
  last_touch?: string;
  landing_page?: string;
  referrer?: string;
  fbp?: string;
  fbc?: string;
} & Partial<Record<(typeof UTM_KEYS)[number], string>>;

function readCookie(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const m = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
  return m ? decodeURIComponent(m[1]) : undefined;
}

/** Read the current URL + cookies and merge into persisted attribution. */
export function captureAttribution(): void {
  if (typeof window === "undefined") return;
  try {
    const p = new URLSearchParams(window.location.search);
    const stored: Attribution = getAttribution();

    if (!stored.first_seen) {
      stored.first_seen = new Date().toISOString();
      stored.landing_page = window.location.pathname + window.location.search;
      stored.referrer = document.referrer || "direct";
    }

    // Last-touch: a fresh campaign in the URL overwrites the campaign fields.
    const hasCampaign = UTM_KEYS.some((k) => p.get(k));
    if (hasCampaign) {
      UTM_KEYS.forEach((k) => {
        const v = p.get(k);
        if (v) stored[k] = v;
      });
      stored.last_touch = new Date().toISOString();
    }

    // Meta browser identifiers for offline/CAPI conversion matching.
    const fbp = readCookie("_fbp");
    const fbc = readCookie("_fbc");
    if (fbp) stored.fbp = fbp;
    if (fbc) stored.fbc = fbc;

    window.localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    /* storage blocked (private mode) — attribution is best-effort */
  }
}

export function getAttribution(): Attribution {
  if (typeof window === "undefined") return {};
  try {
    return JSON.parse(window.localStorage.getItem(KEY) || "{}") as Attribution;
  } catch {
    return {};
  }
}
