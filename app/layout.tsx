import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { fontVariables } from "@/lib/fonts";
import ScrollAnimations from "@/components/ui/ScrollAnimations";
import AttributionCapture from "@/components/analytics/AttributionCapture";
import ExitIntentPopup from "@/components/ui/ExitIntentPopup";

// Only inject GA when the ID is a well-formed measurement ID (guards the inline
// script against a malformed/unexpected env value).
const rawGaId = process.env.NEXT_PUBLIC_GA_ID;
const GA_ID = rawGaId && /^G-[A-Z0-9]+$/i.test(rawGaId) ? rawGaId : null;

// GTM is the single vehicle that maps our dataLayer events (call_click,
// whatsapp_click, book_click, book_completed) to Google Ads conversion actions
// AND the Meta pixel — configured in the GTM UI, no per-conversion code here.
const rawGtmId = process.env.NEXT_PUBLIC_GTM_ID;
const GTM_ID = rawGtmId && /^GTM-[A-Z0-9]+$/i.test(rawGtmId) ? rawGtmId : null;

// Microsoft Clarity — heatmaps + session recordings for post-launch drop-off
// analysis (client brief §Analytics). Project id is lowercase alphanumeric;
// dormant until NEXT_PUBLIC_CLARITY_ID is set. Reuse the WordPress site's id
// so recordings continue seamlessly on the new site.
const rawClarityId = process.env.NEXT_PUBLIC_CLARITY_ID;
const CLARITY_ID = rawClarityId && /^[a-z0-9]+$/i.test(rawClarityId) ? rawClarityId : null;

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://alleviatepainclinic.com";

// Only the live domain may invite indexing. Every other host - the new.*
// staging subdomain, any preview deploy - serves noindex.
//
// This matters more than it looks: the rebuild now mirrors ~530 of the live
// site's URLs, with self-referencing canonicals and a sitemap listing all of
// them. Left indexable, the staging copy competes with alleviatepainclinic.com
// for that site's own rankings.
//
// Deliberately derived from NEXT_PUBLIC_SITE_URL rather than a dedicated
// NOINDEX flag, so there is one switch instead of two that can disagree. The
// same variable already decides the canonical host and the sitemap, and it has
// to be repointed at cutover anyway - which lifts this at the same moment,
// rather than leaving a separate flag behind to noindex production by accident.
const PRODUCTION_HOSTS = new Set(["alleviatepainclinic.com", "www.alleviatepainclinic.com"]);
// On Vercel, only the production deployment with the variable set explicitly
// can be live: a preview build, or a first deploy before anyone has set
// NEXT_PUBLIC_SITE_URL, would otherwise fall back to the live hostname above.
const vercelNotLive =
  !!process.env.VERCEL && (process.env.VERCEL_ENV !== "production" || !process.env.NEXT_PUBLIC_SITE_URL);
const isLiveDomain = PRODUCTION_HOSTS.has(new URL(siteUrl).hostname) && !vercelNotLive;

const title = "Alleviate Pain Clinic - Non-Surgical Pain Management in Bangalore";
const description =
  "Non-surgical, interventional pain management across 5 clinics in Bangalore. We relieve chronic pain and restore mobility - without surgery.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title,
  description,
  applicationName: "Alleviate Pain Clinic",
  // "./" is resolved by Next against metadataBase AND the current route, so one
  // declaration here gives every page its own canonical instead of 14 per-page
  // copies. Matters because ad clicks arrive with ?gclid=/?fbclid= appended,
  // which Google would otherwise be free to index as separate URLs.
  alternates: { canonical: "./" },
  openGraph: {
    title,
    description,
    type: "website",
    locale: "en_IN",
    siteName: "Alleviate Pain Clinic",
    // Was hardcoded to siteUrl, so every page's card claimed to be the homepage.
    url: "./",
    // Without an explicit image, WhatsApp/Messenger fall back to scraping the
    // favicon, which renders the link as a tiny icon rather than a card. 1200x630
    // is the ratio WhatsApp, Facebook and LinkedIn all expect.
    images: [
      {
        url: "/og.jpg",
        width: 1200,
        height: 630,
        alt: "Alleviate Pain Clinic - non-surgical pain management across 5 clinics in Bangalore",
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description, images: ["/og.jpg"] },
  robots: isLiveDomain
    ? { index: true, follow: true }
    : { index: false, follow: false },
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // The reveal boot script below sets data-reveal on <html> before React
    // hydrates. The suppression covers this element's own attributes only.
    <html lang="en" className={fontVariables} suppressHydrationWarning>
      <head>
        {/* Arms the scroll-reveal animation. `.reveal-section` only starts at
            opacity:0 while this attribute is set (see globals.css), so a visitor
            never waits on JS to see content: no script, no attribute, nothing
            hidden — which also retires the old <noscript> override.

            Inline and parser-blocking on purpose. It has to land before first
            paint or below-the-fold sections would flash in and then animate.

            The timer is the other half: it runs off the raw HTML, with no
            dependency on the React bundle, so if the bundle is slow or fails
            outright the attribute drops and every section becomes visible.
            ScrollAnimations sets __revealBooted once it is observing, which
            leaves the animation alone in the normal case. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){var d=document.documentElement;d.setAttribute('data-reveal','on');" +
              "setTimeout(function(){if(!window.__revealBooted)d.removeAttribute('data-reveal')},2500)})()",
          }}
        />
        {GTM_ID && (
          <Script id="gtm-init" strategy="afterInteractive">
            {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','${GTM_ID}');`}
          </Script>
        )}
        {CLARITY_ID && (
          <Script id="clarity-init" strategy="lazyOnload">
            {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","${CLARITY_ID}");`}
          </Script>
        )}
      </head>
      <body>
        {GTM_ID && (
          <noscript>
            <iframe
              src={`https://www.googletagmanager.com/ns.html?id=${GTM_ID}`}
              height="0"
              width="0"
              style={{ display: "none", visibility: "hidden" }}
            />
          </noscript>
        )}
        {children}
        <ScrollAnimations />
        <AttributionCapture />
        <ExitIntentPopup />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
