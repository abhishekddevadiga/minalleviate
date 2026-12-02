import Script from "next/script";

/**
 * Google Ads global site tag (gtag.js), mounted on the landing pages only.
 *
 * The rest of the site reaches Google Ads through the GTM container
 * (`NEXT_PUBLIC_GTM_ID`, app/layout.tsx), which is why this is per-page rather
 * than global: dropping it in the root layout would put a second, independent
 * Ads tag on all ~570 pages.
 *
 * ---------------------------------------------------------------------------
 * NOTE FOR WHOEVER OWNS THE ADS ACCOUNT
 *
 * The live container GTM-TC6R27W already fires conversions for this same ID —
 * a form submit posts to `google.com/ccm/form-data/18022086872`. Loading
 * gtag.js as well is supported (Google de-duplicates a page view), but a
 * *conversion* counted by both the container and a gtag `conversion` event is
 * counted twice. Nothing here sends a conversion event: this is the base tag
 * only, so it is safe alongside GTM. If a `gtag('event', 'conversion', …)` is
 * ever added, remove the matching tag from the container first.
 * ---------------------------------------------------------------------------
 *
 * The ID is a literal rather than an env var on purpose. A Google Ads
 * conversion ID is public (the same reasoning `.env.example` gives for the GTM
 * container ID), and an env var would mean the tag silently does nothing until
 * someone remembers to set it in the Netlify dashboard. `NEXT_PUBLIC_GOOGLE_ADS_ID`
 * still overrides it if a different account is ever needed.
 */
/**
 * Google Ads global site tag (gtag.js), mounted on landing pages.
 *
 * If the GTM container (NEXT_PUBLIC_GTM_ID) is active on the site, GTM already
 * initializes and fires tags for AW-18022086872. In that case, loading a separate
 * gtag.js download is redundant and blocks the main thread during boot.
 * When GTM is configured, this component safely yields to GTM to avoid duplicate
 * execution and main thread contention.
 */
const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID;
const GTM_ACTIVE = rawGtmId && /^GTM-[A-Z0-9]+$/i.test(rawGtmId);

const FALLBACK_ADS_ID = "AW-18022086872";

const raw = process.env.NEXT_PUBLIC_GOOGLE_ADS_ID;
const ADS_ID = raw && /^AW-[0-9]+$/.test(raw) ? raw : FALLBACK_ADS_ID;

export default function GoogleAdsTag() {
  if (GTM_ACTIVE) {
    return null;
  }

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${ADS_ID}`}
        strategy="afterInteractive"
      />
      <Script id="google-ads-tag" strategy="afterInteractive">
        {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${ADS_ID}');`}
      </Script>
    </>
  );
}
