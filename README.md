# Alleviate Pain Clinic — Website

Marketing site for Alleviate Pain Clinic (non-surgical / interventional pain management, 5 clinics in Bangalore). Built from the design handoff with **Next.js (App Router) + React + TypeScript + Tailwind CSS**.

## Run

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build (all routes prerender static)
npm start
```

## Hosting (Vercel)

The site deploys on **Vercel**: every push to `main` goes to production, every
other branch gets a preview URL. GitHub Actions (`.github/workflows/ci.yml`)
only lints, typechecks and tests.

Set these in Vercel → Project → Settings → Environment Variables (see
`.env.example` for the full list):

| Variable | What for |
|---|---|
| `DATABASE_URL` | Postgres for leads and the `/admin` dashboard. **Required**: Vercel has no lasting disk. Add one from Vercel's Storage tab (Neon). |
| `ADMIN_PASSWORD_SHA256` | Leads dashboard password, as its SHA-256 hex. |
| `BOOKING_WEBHOOK_URL` | Pabbly webhook that forwards each lead to the CRM. |
| `NEXT_PUBLIC_SITE_URL` | `https://alleviatepainclinic.com` once the domain points here. Until then the site serves `noindex`. |
| `NEXT_PUBLIC_GTM_ID`, `NEXT_PUBLIC_GA_ID`, `NEXT_PUBLIC_CLARITY_ID` | Tracking. |

| `SANITY_PROJECT_ID` | Turns on the CMS (see below). Unset: the site uses its local content files. |
| `SANITY_DATASET` | Default `production`. |

## Content (Sanity)

Blog posts, doctors and clinics are edited in the Sanity studio (`studio/`,
see `studio/README.md`). The site stays fully static:

1. `npm run build` first runs `scripts/sanity-pull.mjs` (npm `prebuild`).
2. With `SANITY_PROJECT_ID` set, it downloads the published content and writes
   `data/cms/*.json`, which `data/blog.ts`, `data/doctors.ts` and
   `data/locations.ts` use in place of the local copies. If Sanity can't be
   reached the build fails, so old content is never published over new edits.
3. A publish in Sanity has to trigger a rebuild: create a **Deploy Hook** in
   Vercel (Settings → Git → Deploy Hooks, branch `main`) and add its URL as a
   **webhook** in Sanity (sanity.io/manage → API → Webhooks, on create, update
   and delete).

Keep `data/cms/*.json` committed as `[]`. The local copies (`data/blog-posts.json`,
`data/local/*.ts`) are the fallback and the source of the one-time import.

`workers/lp-proxy.js` is a Cloudflare Worker from the previous setup, where the
main domain stayed on WordPress and only `/lp/*` was forwarded to this app. It
is only needed while that split lasts.

> The sections below describe the original build and are partly out of date.
> `docs/HANDOFF.md` is the detailed engineering history.

## Pages

| Route | Content |
|---|---|
| `/` | Home (hero, conditions, treatments, how-it-works, trust, about, team, fellowship, testimonials, reviews, locations, contact) |
| `/knee-pain` | Knee condition landing page |
| `/shoulder-pain` | Shoulder condition landing page |
| `/back-and-spine-pain` | Back & Spine condition landing page |

## Structure

```
app/
  layout.tsx        Fonts + metadata + <ScrollAnimations/> + no-JS reveal fallback
  globals.css       Tokens (CSS vars), @font-face composites, h2 weight-500 override, keyframes
  page.tsx          Home
  {knee,shoulder,back-and-spine}-pain/page.tsx
  fonts/            Local licensed fonts (Canela, Circular Std)
components/
  layout/  TopBar, Header (sticky, mobile hamburger), Footer
  ui/      SectionHeading, Carousel, Accordion, TreatmentTabs, BookingForm,
           Stars, Photo/ImagePlaceholder, VideoThumb, ScrollAnimations
  home/    One component per home section
  condition/ConditionPage.tsx  Data-driven template for all 3 condition pages
  icons.tsx  Inline Feather-style SVG icons (+ PathIcon, BodyIcon)
data/
  site, doctors, reviews, locations, home, conditionPages   ← CMS-ready content
lib/fonts.ts   next/font wiring
public/images/ Placeholder photography (swap for the client's real photos)
```

## Design tokens

Colors, fonts, spacing and shadows live as CSS variables in `app/globals.css` and are mirrored into `tailwind.config.ts` (`text-azure`, `bg-cream`, `shadow-card`, …). Exact pixel values use Tailwind arbitrary values to stay pixel-accurate to the handoff.

- **Fonts:** Canela + Circular Std are **licensed commercial fonts** kept local under `app/fonts/` — confirm the client's web license before shipping. DM Sans + Playfair Display are wired as Google-font fallbacks.
- **Photography:** everything in `public/images/` is a stand-in placeholder; empty image slots render a neutral mint block. Swap in the client's real clinic/doctor photos.

## Interactions

- Sticky header + top bar; mobile hamburger dropdown < 900px.
- Scroll-reveal (IntersectionObserver, staggered grid children) — respects `prefers-reduced-motion` and force-reveals after a 4s safety timeout.
- Team / video / gallery carousels; treatment tabs; FAQ accordion; hover-lift cards; button press-scale.
- Responsive per handoff breakpoints (≤900px, ≤600px).

## Conversion (Playbook-aligned)

Front-end items from the Alleviate Conversion Playbook that are implemented:

- **Sticky mobile 3-lane bar** (`MobileCTABar`) — Call · WhatsApp · Book fixed to the viewport bottom < 900px, Book dominant. The playbook's highest-ROI element.
- **WhatsApp deep-links** — every WhatsApp CTA is a `wa.me` link carrying a **page-specific pre-filled message** (`data/conversion.ts`), so the care team sees the condition before the first reply.
- **Outcome-framed CTAs** — "Book Your Consultation", "Talk to a Pain Specialist", etc.
- **Rating badge beside the primary CTA** on every hero (home + condition pages).
- **All three lanes in the final CTA block** on every page.
- **GA4 event hooks** — `LaneLink` fires `call_click` / `whatsapp_click` / `book_click` (with `location` + `page`) from both inline CTAs and the sticky bar. Events flow the moment `NEXT_PUBLIC_GA_ID` is set.

### Booking lane (`/book`)

The single Book destination sitewide (§6.1). A multi-step **routing flow** (§6.2, §7.1):
condition → location → doctor preference → date/time → details (**phone asked last**, §7.2),
with a progress indicator, deep-link prefill (`/book?condition=knee-pain` skips the condition
step), and **UTM/gclid/fbclid capture**. It ends on a **custom confirmation** (§6.5) that fires
`book_completed`, shows a booking summary, **Get Directions** to the chosen clinic, and a
**WhatsApp "send your reports in advance"** button.

- **Calendly seam:** set `NEXT_PUBLIC_CALENDLY_URL` to your routing-form URL and `/book`
  renders the inline Calendly widget (`CalendlyEmbed`) with UTM pass-through instead of the
  native flow. Until then the native flow is the working interim (it `console.info`s the
  payload where the real Calendly + CRM write goes).
- Funnel events: `routing_start`, `routing_step`, `routing_complete`, `book_completed`.

### Condition-page persuasion sections (§2.2)

Inserted in playbook order: **symptom checklist** (self-qualification, after hero) → anatomy →
conditions → **how non-surgical treatment works (3 steps)** → **non-surgical vs surgery
comparison** → warnings → diagnosis → treatments → differentiators → doctors → testimonials →
**consultation offer / pricing anchor** → gallery → FAQ → final CTA. Copy lives in
`data/conversionContent.ts` (shared) and `symptoms` per condition in `data/conditionPages.ts`.

### Attribution & measurement (§6.6, §9.1)

`lib/attribution.ts` + `AttributionCapture` capture UTMs and ad click IDs
(`gclid`, `fbclid`, plus Meta's `_fbp`/`_fbc` cookies) on landing, keep **first- and
last-touch** in `localStorage`, and **persist them across navigation**. The booking submit
sends the full attribution object with the lead — so the CRM can later upload a
**showed-appointment** as an offline conversion mapped back to the original click.

### Booking submit → CRM (`/api/book`)

The booking flow POSTs to `app/api/book/route.ts`, which validates the request, mints a
booking **reference** (shown on the confirmation), and forwards the record to
`BOOKING_WEBHOOK_URL` (Zapier / Make / n8n / direct CRM webhook) — logging it if that env
isn't set. A webhook failure never blocks the patient's booking. Attribution fields
(`utm_source`, `gclid`, `keyword`, …) are sent both flat at the top level — for easy
mapping in Pabbly — and nested under `attribution`.

### Per-location Google reviews (§10)

`data/locations.ts` exposes `mapsHref()` (directions) and `reviewHref()` (one-tap
"write a review" once a `placeId` is filled in, else a Maps search). Surfaced on the
Locations cards and reused on the booking confirmation; the `reviewHref` is also the URL the
post-visit WhatsApp review request should send.

### Config & env

`data/conversion.ts`:
- `WHATSAPP_NUMBER` — **placeholder**; swap for the clinic's real WhatsApp Business API number.
- `homeLanes` / `conditionLanes` / `bookLanes` — per-page pre-filled WhatsApp messages + book targets (now `/book`).

`data/locations.ts`:
- `placeId` per clinic — fill in Google Place IDs to unlock one-tap review deep-links.

```bash
# .env.local
NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX          # activates GA4 + all lane/funnel events
NEXT_PUBLIC_CALENDLY_URL=https://calendly.com/alleviate/routing-form   # optional: real booking widget
BOOKING_WEBHOOK_URL=https://hooks.zapier.com/...                       # booking → CRM
```

**Ops/tooling still owned by the clinic** (not code): WhatsApp Business API + qualification flow, per-source call-tracking numbers, Calendly account + per-doctor/location event types + reminder sequences, CRM, the offline-conversion upload job (data is captured; the upload runs server/CRM-side), and the speed-to-lead SLAs.

## Testing

```bash
npm test          # full suite (builds + serves, then runs Playwright)
npm run test:unit # just the pure allow-list unit tests
```

- `tests/booking.unit.spec.ts` — unit tests for `lib/booking.ts` `sanitizeBooking` (arbitrary-field stripping, attribution allow-list, length caps, validation, honeypot).
- `tests/booking-api.spec.ts` — `/api/book` status codes (200 / 400 / 413 / 429 / honeypot).
- `tests/smoke.spec.ts` — home, condition page, mobile sticky bar, and the end-to-end booking flow to a confirmation reference.

The booking sanitizer is a pure, framework-free module (`lib/booking.ts`) so it's testable without a server; the route (`app/api/book/route.ts`) only adds transport concerns (size cap, rate limit, delivery).

## Images

All imagery is optimized via `next/image`: logos are static-imported (intrinsic dimensions, no CLS), and the `Photo` component renders `fill` + `object-cover` inside a sized box. The hero image is `priority` (LCP). Swap the placeholder files in `public/images/` for the client's real photography — no code changes needed.

## Security

- **HTTP headers** (`next.config.mjs`): CSP (prod), `X-Frame-Options`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`, HSTS; `X-Powered-By` removed. The CSP allow-lists only Google Analytics + Calendly; `'unsafe-inline'` on script/style is a documented trade-off for App Router hydration + the GA snippet.
- **`/api/book`** is hardened: 8 KB body cap, strict field **allow-list** (arbitrary client fields never reach the CRM), per-field length limits, a hidden-field **honeypot**, and best-effort in-memory **rate limiting** (5/min/IP — front with a WAF/edge limiter on serverless). It never logs raw PII.
- **Secrets**: `.gitignore` excludes all `.env*` files; `.env.example` documents config. `BOOKING_WEBHOOK_URL` is server-only (no `NEXT_PUBLIC_`).
- **Links**: every `target="_blank"` carries `rel="noopener noreferrer"`. No `eval`/`innerHTML`; `dangerouslySetInnerHTML` is used only with static internal icon strings.
- **Forms** POST to `/api/book` (no lead is silently dropped) and show a consent line.

## Moving content to a CMS

All repeating content (doctors, reviews, locations, conditions, treatments, FAQ, condition-page copy) is isolated in `data/*.ts` with typed shapes — point those at a CMS/API without touching components.
