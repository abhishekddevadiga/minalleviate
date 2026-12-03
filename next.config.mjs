/** @type {import('next').NextConfig} */

const isProd = process.env.NODE_ENV === "production";

// Content-Security-Policy. 'unsafe-inline' on script/style is a deliberate
// trade-off: Next's App Router hydration and the GA4 init use inline snippets,
// and nonce-based CSP is brittle with the App Router.
//
// The third-party origins below are not decoration — GTM loads its tags from
// them at runtime, and anything missing here is silently dropped by the browser
// while the GTM UI still reports the tag as firing. Grouped by what they serve:
//
//   Google Ads / remarketing  googleadservices, doubleclick, google.com/ccm
//   Meta pixel                connect.facebook.net, facebook.com
//   Microsoft Clarity         clarity.ms
//   Cloudflare Web Analytics  static.cloudflareinsights.com
const googleTagHosts =
  // `https://google.com` (apex) is listed as well as `www`: Google Ads posts
  // enhanced-conversion payloads to `google.com/ccm/form-data/<id>`, and a CSP
  // host match is exact — `https://www.google.com` does NOT cover the apex. Left
  // out, every conversion ping is blocked with "Refused to connect", which is
  // silent unless someone is watching the console.
  "https://www.googletagmanager.com https://*.googletagmanager.com https://www.googleadservices.com https://googleads.g.doubleclick.net https://*.doubleclick.net https://www.google.com https://google.com https://*.g.doubleclick.net";
// Bare hosts are listed alongside their wildcards on purpose: a CSP `*.` only
// matches subdomains, so `*.analytics.google.com` does NOT cover
// `analytics.google.com`, which GA4 posts to directly.
const analyticsHosts =
  "https://www.google-analytics.com https://*.google-analytics.com https://analytics.google.com https://*.analytics.google.com";
const metaHosts = "https://connect.facebook.net https://*.facebook.com https://*.facebook.net";
const clarityHosts = "https://www.clarity.ms https://*.clarity.ms";
const cloudflareHosts = "https://static.cloudflareinsights.com https://cloudflareinsights.com";

const csp = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'self'",
  "form-action 'self'",
  `script-src 'self' 'unsafe-inline' ${googleTagHosts} ${analyticsHosts} ${metaHosts} ${clarityHosts} ${cloudflareHosts} https://assets.calendly.com`,
  "style-src 'self' 'unsafe-inline' https://assets.calendly.com",
  "img-src 'self' data: https:",
  "font-src 'self' data:",
  // Tags beacon their hits back over fetch/XHR, so every host that can send a
  // conversion must be listed here as well as in script-src.
  `connect-src 'self' ${analyticsHosts} ${googleTagHosts} ${metaHosts} ${clarityHosts} ${cloudflareHosts} https://calendly.com https://*.calendly.com`,
  // googletagmanager.com is needed for GTM's <noscript> fallback iframe
  // (ns.html); doubleclick/facebook for Ads and Meta conversion iframes.
  //
  // instagram.com is for the reel embeds in ConditionVideos, which open in the
  // on-site modal via /reel/<id>/embed. It was missing, so all eight of them
  // were refused by the browser in production while YouTube played fine —
  // `*.facebook.com` does not cover instagram.com, Meta ownership regardless.
  "frame-src https://www.googletagmanager.com https://td.doubleclick.net https://*.doubleclick.net https://www.facebook.com https://www.instagram.com https://calendly.com https://*.calendly.com https://www.youtube-nocookie.com https://www.youtube.com",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  // CSP only in production so it never interferes with the dev HMR/eval pipeline.
  ...(isProd ? [{ key: "Content-Security-Policy", value: csp }] : []),
];

// Next stamps prerendered pages with `s-maxage=31536000`, so Cloudflare holds the
// HTML for a year. Every build mints new chunk hashes and deletes the old ones, so
// that year-old HTML ends up requesting /_next/static/chunks/*.js files that no
// longer exist — a 404 that kills hydration (carousels, booking modal and the
// scroll reveals all stop working). Documents therefore revalidate every 30s.
// Deliberately no stale-while-revalidate: serving stale HTML is the exact failure
// being fixed here. Hashed /_next/ assets keep their immutable caching — the
// negative lookahead in the rule below keeps them out of this.
const htmlCacheControl = "public, max-age=0, s-maxage=30";

// Mirrors the noindex decision in app/layout.tsx - see the reasoning there.
// Kept in step with it: both read NEXT_PUBLIC_SITE_URL, so repointing that one
// variable at cutover flips the meta tag and this header together.
//
// The meta tag alone would leave a hole. public/wp-content/uploads is ~61MB of
// media migrated off the old site, and an image cannot carry a meta tag - only
// this header keeps the staging copies out of Google Images.
const PRODUCTION_HOSTS = new Set(["alleviatepainclinic.com", "www.alleviatepainclinic.com"]);
// On Vercel, previews and a production deploy without the variable set stay noindex.
const vercelNotLive =
  !!process.env.VERCEL && (process.env.VERCEL_ENV !== "production" || !process.env.NEXT_PUBLIC_SITE_URL);
const isLiveDomain =
  PRODUCTION_HOSTS.has(new URL(process.env.NEXT_PUBLIC_SITE_URL || "https://alleviatepainclinic.com").hostname) &&
  !vercelNotLive;
const indexingHeaders = isLiveDomain
  ? []
  : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig = {
  reactStrictMode: true,
  // Every URL ends in a slash. Next normalises <Link> hrefs and 308-redirects
  // the slashless form, so old inbound links and the redirect table above keep
  // working; the source hrefs are written with the slash anyway so an internal
  // click never pays for the redirect hop.
  trailingSlash: true,
  poweredByHeader: false, // don't advertise the framework
  // Inline above-the-fold CSS (via beasties) so the stylesheet isn't
  // render-blocking — cuts FCP/LCP. Rest of the CSS loads async.
  experimental: { optimizeCss: true },
  images: {
    // AVIF first (much smaller than WebP for photos → faster LCP), WebP fallback.
    formats: ["image/avif", "image/webp"],
    // 50 is for the condition hero backdrop: it sits under an ~88% scrim, so the
    // extra fidelity is invisible while the bytes are on the LCP critical path.
    qualities: [50, 60, 75],
    minimumCacheTTL: 31536000,
    // Pictures uploaded in the Sanity studio.
    remotePatterns: [{ protocol: "https", hostname: "cdn.sanity.io", pathname: "/images/**" }],
  },
  async redirects() {
    return [
      // The /lp/{slug}-v3/ pages became /lp/{slug}-treatment/ on 29 Oct 2026
      // (restructure-lp/pages.ts). Links sent to the client still use -v3.
      { source: "/lp/:slug-v3/", destination: "/lp/:slug-treatment/", permanent: true },

      // The twenty condition×branch clinic pages moved under their branch:
      // /our-clinics/knee-pain-clinic-in-jayanagar -> /jayanagar/knee-pain-clinic.
      // The old slug is exactly `<condition>-clinic-in-<area>`, so one rule per
      // condition covers all five branches — and any branch added later.
      { source: "/our-clinics/back-pain-clinic-in-:area", destination: "/:area/back-pain-clinic/", permanent: true },
      { source: "/our-clinics/knee-pain-clinic-in-:area", destination: "/:area/knee-pain-clinic/", permanent: true },
      { source: "/our-clinics/neck-pain-clinic-in-:area", destination: "/:area/neck-pain-clinic/", permanent: true },
      { source: "/our-clinics/shoulder-pain-clinic-in-:area", destination: "/:area/shoulder-pain-clinic/", permanent: true },

      // Two condition hubs were renamed in the rebuild. Each rule also covers
      // that hub's sub-condition pages (14 and 5 respectively), which keep their
      // own slugs — e.g. /back-and-spine-conditions/spinal-stenosis ->
      // /back-and-spine-pain/spinal-stenosis. The other eight hubs kept their
      // live slug and need no rule.
      { source: "/back-and-spine-conditions", destination: "/back-and-spine-pain/", permanent: true },
      // Ahead of the prefix rule below: this child was renamed as well as
      // re-parented, so the generic :sub+ mapping would land on a 404.
      {
        source: "/back-and-spine-conditions/myofascial-pain-syndrome-trigger-points",
        destination: "/back-and-spine-pain/myofascial-pain-syndrome/",
        permanent: true,
      },
      { source: "/back-and-spine-conditions/:sub+", destination: "/back-and-spine-pain/:sub+/", permanent: true },
      { source: "/chronic-pain-conditions", destination: "/chronic-pain/", permanent: true },
      { source: "/chronic-pain-conditions/:sub+", destination: "/chronic-pain/:sub+/", permanent: true },

      // Three procedures were published under two hubs each, with identical
      // copy. Only the clinically correct parent is built.
      { source: "/endoscopic-spine-procedure/prolotherapy", destination: "/regenerative-medicine-treatment/prolotherapy/", permanent: true },
      { source: "/endoscopic-spine-procedure/stem-cell-therapy", destination: "/regenerative-medicine-treatment/stem-cell-therapy/", permanent: true },
      { source: "/non-surgical-injections-and-blocks/thoracic-facet-radiofrequency-neurotomy", destination: "/radiofrequency-ablation/thoracic-facet-radiofrequency-neurotomy/", permanent: true },

      // "Treatment Injections" — the botulinum toxin page. Published at the site
      // root on the old site, though its own breadcrumb and the injections hub
      // grid both file it under that hub. Built where it belongs, with the live
      // URL pointed at it so nothing that links the old address breaks.
      { source: "/application-of-treatment-in-the-management-of-musculoskeletal-pain", destination: "/non-surgical-injections-and-blocks/application-of-treatment-in-the-management-of-musculoskeletal-pain/", permanent: true },

      // Root-level copies of pages that also live under a hub. The live site
      // serves both; the rebuild keeps only the hub child.
      { source: "/cervical-facet-radiofrequency-ablation", destination: "/radiofrequency-ablation/cervical-facet-radiofrequency-ablation/", permanent: true },
      { source: "/cooled-radiofrequency-ablation", destination: "/radiofrequency-ablation/cooled-radiofrequency-ablation/", permanent: true },
      { source: "/intrathecal-pump-implant", destination: "/discography/intrathecal-pump-implant/", permanent: true },
      { source: "/lumbar-injections", destination: "/non-surgical-injections-and-blocks/lumbar-injections/", permanent: true },
      { source: "/sacroiliac-joint-injections", destination: "/non-surgical-injections-and-blocks/sacroiliac-joint-injections/", permanent: true },
      { source: "/platelet-rich-plasma-therapy", destination: "/regenerative-medicine-treatment/platelet-rich-plasma-therapy/", permanent: true },
      { source: "/non-surgical-injections-blocks", destination: "/non-surgical-injections-and-blocks/", permanent: true },
      // This one is a condition, not a treatment, despite sitting at the root.
      { source: "/cervical-radiculopathy", destination: "/neck-pain/cervical-radiculopathy/", permanent: true },

      // Twenty-four posts are published on the live site under a longer slug
      // than the one the rebuild uses. The live form is what Google has
      // indexed and what the old site still hands out, so each is mapped onto
      // its counterpart here rather than left to 404. Two ("...-2") are
      // WordPress duplicates of a post that already exists.
      { source: "/blog/algophobia-fear-of-pain-causes-symptoms-complete-treatment-guide", destination: "/blog/algophobia-causes-symptoms-treatment/", permanent: true },
      { source: "/blog/best-oil-for-knee-joint-pain-10-proven-options-for-natural-relief", destination: "/blog/best-oil-for-knee-joint-pain/", permanent: true },
      { source: "/blog/disc-biacuplasty-for-low-back-pain-relief", destination: "/blog/understanding-what-disc-biacuplasty-can-do-for-your-low-back-pain/", permanent: true },
      { source: "/blog/disc-bulge-vs-disc-herniation-whats-the-difference-and-does-it-matter-for-treatment", destination: "/blog/disc-bulge-vs-disc-herniation/", permanent: true },
      { source: "/blog/fibromyalgia-causes-symptoms-diagnosis-treatment", destination: "/blog/fibromyalgia-causes-symptoms-treatment/", permanent: true },
      { source: "/blog/heel-bursitis-understanding-types-symptoms-effective-treatment-options", destination: "/blog/heel-bursitis-types-symptoms-treatment/", permanent: true },
      { source: "/blog/heel-pain-treatment-symptoms-causes", destination: "/blog/heel-pain-causes-treatment-and-symptoms/", permanent: true },
      { source: "/blog/hip-impingement-symptoms-causes-and-treatment", destination: "/blog/hip-impingement-causes-and-treatment/", permanent: true },
      { source: "/blog/how-to-use-a-lower-back-brace-complete-guide-for-pain-relief", destination: "/blog/how-to-use-lower-back-brace/", permanent: true },
      { source: "/blog/knee-pain-treatment-symptoms-causes", destination: "/blog/knee-pain-causes-treatment-and-symptoms/", permanent: true },
      { source: "/blog/knee-pain-when-going-up-stairs-causes-treatment", destination: "/blog/knee-pain-when-climbing-stairs-causes-symptoms-treatment/", permanent: true },
      { source: "/blog/left-shoulder-pain-14-causes-cardiac-warning-signs-treatment-guide", destination: "/blog/left-shoulder-pain-causes-treatment/", permanent: true },
      { source: "/blog/lower-back-hurt-when-sitting-causes-treatment-2", destination: "/blog/treating-ligament-laxity-in-ehlers-danlos-syndrome-with-prp-and-prolotherapy/", permanent: true },
      { source: "/blog/lumbar-traction-understanding-uses-procedure-treatment-benefits", destination: "/blog/lumbar-traction-uses-procedure-treatment/", permanent: true },
      { source: "/blog/osgood-schlatter-disease-in-adults-symptoms-causes-treatment-guide", destination: "/blog/osgood-schlatter-disease-in-adults/", permanent: true },
      { source: "/blog/painful-swollen-lymph-nodes-in-neck-causes-symptoms-treatment-guide", destination: "/blog/painful-swollen-lymph-nodes-in-neck/", permanent: true },
      { source: "/blog/plica-syndrome-understanding-symptoms-causes-treatment-options", destination: "/blog/plica-syndrome-symptoms-causes-treatment/", permanent: true },
      { source: "/blog/right-shoulder-pain-12-causes-symptoms-complete-treatment-guide", destination: "/blog/right-shoulder-pain-causes-treatment/", permanent: true },
      { source: "/blog/sinus-tarsi-syndrome-understanding-causes-symptoms-treatment-options", destination: "/blog/sinus-tarsi-syndrome-symptoms-treatment/", permanent: true },
      { source: "/blog/spinal-deformity-101-types-symptoms-complete-treatment-guide", destination: "/blog/spinal-deformity-symptoms-types-treatment/", permanent: true },
      { source: "/blog/spinal-tumors-types-causes-symptoms-complete-treatment-guide", destination: "/blog/spinal-tumors-types-causes-treatment/", permanent: true },
      { source: "/blog/symptoms-of-cervical-instability-causes-signs-treatment", destination: "/blog/symptoms-of-cervical-instability-understanding-underlying-mechanisms/", permanent: true },
      { source: "/blog/thumb-arthritis-understanding-causes-symptoms-treatment", destination: "/blog/thumb-arthritis-causes-treatment/", permanent: true },
      { source: "/blog/what-causes-pain-on-the-outside-of-your-knee-exploring-causes-and-treatment-options-2", destination: "/blog/what-causes-pain-on-the-outside-of-your-knee-exploring-causes-and-treatment-options/", permanent: true },

      // Posts published outside /blog/ now live under it, slug unchanged.
      { source: "/vlog/:slug", destination: "/blog/:slug/", permanent: true },
      { source: "/article/:slug", destination: "/blog/:slug/", permanent: true },
      { source: "/general/:slug", destination: "/blog/:slug/", permanent: true },
      { source: "/uncategorized/:slug", destination: "/blog/:slug/", permanent: true },

      // The custom blog category landings are replaced by real category routes.
      { source: "/back-pain-category", destination: "/blog/category/back-pain/", permanent: true },
      { source: "/knee-pain-category", destination: "/blog/category/knee-pain/", permanent: true },
      { source: "/neck-pain-category", destination: "/blog/category/neck-pain/", permanent: true },
      { source: "/shoulder-pain-category", destination: "/blog/category/shoulder-pain/", permanent: true },

      // WordPress taxonomy archives have no equivalent; the blog index is the
      // nearest useful page. post-author archives go to the person's profile.
      { source: "/category/:slug*", destination: "/blog/", permanent: true },
      { source: "/author/:slug*", destination: "/blog/", permanent: true },
      { source: "/post-author/pooja-shankar-2", destination: "/pooja-shankar/", permanent: true },
      { source: "/post-author/:slug", destination: "/:slug/", permanent: true },

      // Superseded copies of the condition hubs, still indexed.
      { source: "/back-and-spine-conditions-old-2025", destination: "/back-and-spine-pain/", permanent: true },
      { source: "/chronic-pain-conditions-old-2025", destination: "/chronic-pain/", permanent: true },
      { source: "/elbow-pain-old-2025", destination: "/elbow-pain/", permanent: true },
      { source: "/foot-and-ankle-pain-old-2025", destination: "/foot-and-ankle-pain/", permanent: true },
      { source: "/hand-and-wrist-pain-old-2025", destination: "/hand-and-wrist-pain/", permanent: true },
      { source: "/headaches-old-2025", destination: "/headaches/", permanent: true },
      { source: "/hip-pain-old-2025", destination: "/hip-pain/", permanent: true },
      { source: "/knee-pain-old-2025", destination: "/knee-pain/", permanent: true },
      { source: "/neck-pain-old-2025", destination: "/neck-pain/", permanent: true },
      { source: "/shoulder-pain-old-2025", destination: "/shoulder-pain/", permanent: true },

      // One thank-you page replaces the seventeen per-campaign variants.
      { source: "/:slug(.*)-thankyou", destination: "/thank-you/", permanent: true },
      { source: "/:path*/:slug(.*)-thank-you", destination: "/thank-you/", permanent: true },
      { source: "/lp-thankyou", destination: "/thank-you/", permanent: true },

      // Campaign landing pages fold into /lp/[condition] or the booking flow.
      //
      // /lp-back-pain, /lp-knee-pain and /lp-shoulder-and-neck-pain are NOT
      // redirected: they are real pages again (app/lp-*/page.tsx), carrying the
      // WordPress originals' content in this site's design. The live Google Ads
      // campaigns point at those three URLs, so a redirect here would bounce
      // every paid click off its own landing page.
      { source: "/lp", destination: "/book/", permanent: true },
      { source: "/appointment-for-back-pain", destination: "/lp/back-and-spine-pain/", permanent: true },
      { source: "/pain-management-appointments", destination: "/book/", permanent: true },
      { source: "/knee-pain-treatment-without-surgery", destination: "/lp/knee-pain/", permanent: true },
      { source: "/shoulder-pain-treatment-without-surgery", destination: "/lp/shoulder-pain/", permanent: true },
      { source: "/frozen-shoulder-pain-treatment", destination: "/shoulder-pain/frozen-shoulder-adhesive-capsulitis/", permanent: true },
      { source: "/left-shoulder-pain-treatment", destination: "/shoulder-pain/", permanent: true },
      { source: "/knee-pain-treatment/knee-pain-thank-you", destination: "/thank-you/", permanent: true },

      // Two physiotherapists were published under both a "Dr."-prefixed and a
      // bare-name URL. Both are indexed, so both must resolve; the "Dr." form
      // is canonical and the rebuild only builds that one. See DOCTOR_ALIASES
      // in scripts/migrate-pages.mjs, which folds the pair's content together.
      { source: "/priyanka-kumari", destination: "/dr-priyanka-kumari/", permanent: true },
      { source: "/shreyashree-b-m", destination: "/dr-shreyashree-b-m/", permanent: true },

      // Targets that migrated blog copy links to and that no longer exist at
      // that address. These are inbound links inside 300+ articles, not site
      // navigation, so they cannot be edited away one by one — and every one of
      // them was a 404 on the rebuild. Each destination below is the same
      // subject at its current home; anything without an unambiguous match was
      // deliberately left to 404 rather than guessed at.
      { source: "/book-an-appointment", destination: "/book/", permanent: true },
      { source: "/book-appointment", destination: "/book/", permanent: true },
      { source: "/our-doctors", destination: "/our-team/", permanent: true },
      { source: "/platelet-rich-plasma-injection", destination: "/regenerative-medicine-treatment/platelet-rich-plasma-therapy/", permanent: true },
      { source: "/endoscopic-spine-procedure/stem-cell", destination: "/regenerative-medicine-treatment/stem-cell-therapy/", permanent: true },
      { source: "/injection-for-shoulder-pain", destination: "/shoulder-pain/", permanent: true },
      { source: "/treatments/back-pain-treatment", destination: "/back-and-spine-pain/", permanent: true },
      // A live orphan campaign page - 200 on the old site but absent from its
      // sitemap - that two migrated posts link to. The condition hub is the
      // same subject. Exact source, so the /knee-pain-thank-you child above
      // is unaffected.
      { source: "/knee-pain-treatment", destination: "/knee-pain/", permanent: true },
      { source: "/non-surgical-injections-and-blocks/treatment-injections", destination: "/non-surgical-injections-and-blocks/", permanent: true },
      { source: "/non-surgical-injections-and-blocks/medial-branch-block", destination: "/non-surgical-injections-and-blocks/", permanent: true },
      { source: "/radiofrequency-ablation__trashed/:sub+", destination: "/radiofrequency-ablation/:sub+/", permanent: true },

      // Condition pages that used to sit at the root and now live under a hub.
      { source: "/rotator-cuff-tendinopathy-tendonitis-tendinosis", destination: "/shoulder-pain/rotator-cuff-tendinopathy-tendonitis-tendinosis/", permanent: true },
      { source: "/glenoid-labral-tears", destination: "/shoulder-pain/glenoid-labral-tears/", permanent: true },
      { source: "/tennis-elbow-lateral-epicondylitis", destination: "/elbow-pain/tennis-elbow-lateral-epicondylitis/", permanent: true },
      { source: "/quadriceps-tendonitis", destination: "/knee-pain/quadriceps-tendonitis/", permanent: true },
      { source: "/meniscal-tears", destination: "/knee-pain/meniscal-tears/", permanent: true },
      { source: "/retrocalcaneal-bursitis", destination: "/foot-and-ankle-pain/retrocalcaneal-bursitis/", permanent: true },
      { source: "/achilles-tendonitis", destination: "/foot-and-ankle-pain/achilles-tendonitis/", permanent: true },
      { source: "/tail-bone-pain", destination: "/back-and-spine-pain/tail-bone-pain/", permanent: true },
      { source: "/cervical-facet-joint-syndrome", destination: "/neck-pain/cervical-facet-joint-syndrome/", permanent: true },

      // Wrong slug for a page that does exist.
      { source: "/knee-pain/meniscus-tear", destination: "/knee-pain/meniscal-tears/", permanent: true },
      { source: "/knee-pain/acl-pcl-tear-sprain", destination: "/knee-pain/acl-pcl-tear/", permanent: true },
      { source: "/shoulder-pain/rotator-cuff-injuries", destination: "/shoulder-pain/rotator-cuff-tendinopathy-tendonitis-tendinosis/", permanent: true },
      { source: "/neck-pain/anatomy-of-the-cervical-spine", destination: "/neck-pain/", permanent: true },
      { source: "/blog/quadriceps-tendonitis", destination: "/knee-pain/quadriceps-tendonitis/", permanent: true },
      // The live site spells this one "fibromyagia" and that URL is indexed, so
      // it stays as-is and the correct spelling redirects onto it.
      { source: "/fibromyalgia", destination: "/chronic-pain/fibromyagia/", permanent: true },
      { source: "/chronic-pain/fibromyalgia", destination: "/chronic-pain/fibromyagia/", permanent: true },

      // Not an article — the live site 301s this to the blog index, so match it.
      { source: "/blog/prolotherapy", destination: "/blog/", permanent: true },

      // Dated one-off, and the WordPress plumbing endpoints.
      { source: "/alleviate-pain-medicine-fellowship-programme-2023-24", destination: "/fellowship/", permanent: true },
      { source: "/form", destination: "/book/", permanent: true },
      { source: "/pabbly", destination: "/book/", permanent: true },
      { source: "/spucpt/popups", destination: "/", permanent: true },
    ];
  },
  // Every landing page also answers at /lp/<name>-pain/. On the live domain
  // only /lp/* reaches this app (workers/lp-proxy.js): /lp-back-pain/,
  // /lp-knee-pain/ and /lp-shoulder-and-neck-pain/ there are still WordPress.
  // A rewrite, not a redirect: the URL stays under /lp/, and the page keeps
  // its own headline and tracking key.
  async rewrites() {
    return {
      // /lp/knee-pain/ is a built /lp/{condition}/ page, so only a rewrite that
      // runs before the pages can put the campaign page there. The two must be
      // the same page: the ads and the client treat them as one.
      beforeFiles: [
        { source: "/lp/knee-pain/", destination: "/lp-knee-pain/" },
        // The thank-you page under /lp/, the only path the live domain forwards
        // here (workers/lp-proxy.js). Before the pages, or /lp/[condition] takes it.
        { source: "/lp/thank-you/", destination: "/thank-you/" },
      ],
      afterFiles: [
        { source: "/lp/back-pain/", destination: "/lp-back-pain/" },
        { source: "/lp/shoulder-and-neck-pain/", destination: "/lp-shoulder-and-neck-pain/" },
      ],
    };
  },
  async headers() {
    return [
      { source: "/:path*", headers: [...securityHeaders, ...indexingHeaders] },
      { source: "/", headers: [{ key: "Cache-Control", value: htmlCacheControl }] },
      {
        // admin/ sends its own no-store: a shared cache must never hold a lead.
        source: "/:path((?!_next/|images/|wp-content/|api/|admin/).*)",
        headers: [{ key: "Cache-Control", value: htmlCacheControl }],
      },
      {
        // Files in public/ ship with `max-age=0` by default, so Cloudflare never
        // caches them and every hit falls through to the origin. These filenames
        // aren't content-hashed, so the CDN TTL is kept to a day: long enough to
        // absorb the traffic, short enough that a replaced image self-heals
        // without a manual purge.
        //
        // `/wp-content/uploads` is the migrated WordPress media, now served from
        // public/ (scripts/fetch-wp-media.mjs). It keeps its original path so the
        // URLs the old site handed out still resolve after cutover.
        source: "/:dir(images|wp-content)/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
