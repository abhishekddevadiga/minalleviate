# Campaign landing pages

The three WordPress campaign landing pages that Google Ads traffic lands on
exist here in **two** forms:

| URL                                     | Design                | Built from                                   |
| --------------------------------------- | --------------------- | -------------------------------------------- |
| `/lp-back-pain/`                        | The approved v2 one   | `components/landing-v2/` + `data/landingV2/` |
| `/lp-knee-pain/`                        | The approved v2 one   | `components/landing-v2/` + `data/landingV2/` |
| `/lp-shoulder-and-neck-pain/`           | The approved v2 one   | `components/landing-v2/` + `data/landingV2/` |
| `/lp-classic/back-pain/`                | The old WordPress one | `components/landing-classic/`                |
| `/lp-classic/knee-pain/`                | The old WordPress one | `components/landing-classic/`                |
| `/lp-classic/shoulder-and-neck-pain/`   | The old WordPress one | `components/landing-classic/`                |

**The live ad URLs are the three at the top.** They draw the v2 template. That is the design the client approved on `/lp-shoulder-v2/`. The
ten `/lp/<condition>/` pages draw it too.

The body of each campaign page is the record of one condition. Each route keeps
three things of its own: the headline and subhead, the page title, and the
tracking `page` key. The headline, the subhead and the title still come from
the scraped content in `data/landingClassic.ts`.

`/lp-classic/` is the pixel-for-pixel copy of the old design. It stays for
reference and for A/B comparison. It reads all its content from
`data/landingClassic.ts`. To remove it, delete `app/lp-classic/` and
`components/landing-classic/`. Keep `data/landingClassic.ts`: the three v2
routes above and `data/home.ts` read it too.

All six are `noindex`: they repeat the treatment, doctor and FAQ copy the
canonical condition pages rank on, and paid traffic arrives by ad click.

## Routing

`next.config.mjs` used to 301 `/lp-back-pain` and its two siblings to
`/lp/<condition>/`. Those three rules are **gone** — the paths are real pages
again, and a redirect there would bounce every paid click off its own landing
page. The rest of that redirect block is untouched.

On the live domain, only `/lp/*` comes to this app (`workers/lp-proxy.js`).
So each campaign page also has an address under `/lp/`. These are rewrites
in `next.config.mjs`, so the address stays the same in the browser:

- `/lp/back-pain/` shows `/lp-back-pain/`.
- `/lp/knee-pain/` shows `/lp-knee-pain/`. This rewrite runs before the
  pages, because `/lp/knee-pain/` is also an `/lp/<condition>/` page.
- `/lp/shoulder-and-neck-pain/` shows `/lp-shoulder-and-neck-pain/`.

## The v2 pages

```
app/lp-back-pain/page.tsx                 one thin route file per URL
app/lp-knee-pain/page.tsx
app/lp-shoulder-and-neck-pain/page.tsx
app/lp/[condition]/page.tsx               the ten /lp/<condition>/ pages

components/landing-v2/
  LandingV2Lp.tsx           the landing chrome: brand-only header, compact footer
  LandingV2Body.tsx         the template. Read its HOW TO ADD A CONDITION note

data/landingV2/
  record.ts                 the type of the content of one page
  shoulder.ts               the reference record, written by hand
  build.ts                  builds every other record from data/conditionPages.ts
  <condition-slug>.ts       one file per condition: what that page adds
  adSafe.ts                 the flagged-word pattern and the build-time guard
```

`build.ts` makes every record except the shoulder one. It reads the copy that
the canonical `/<condition>/` page already has. So a landing page and its
canonical page cannot drift apart in content.

The file of a condition holds only what differs for that page: the rewrites
that take flagged words out, and the photographs that show its body region.

`/lp-shoulder-and-neck-pain/` uses the shoulder record with a different
headline. `data/landingV2/shoulder-and-neck-pain.ts` says why.

### NMC rules

The NMC guidelines on ethical advertising of 6 Oct 2026 (R-13014/01/2024-Ethics)
apply to these pages. On the call of 13 Oct 2026 the client asked for these
changes, and the v2 template now has them:

- No "free" in the header strip or on the hero cards (clause 8.1(x)).
- No count of patients treated (8.1(iii)).
- No patient reviews, no patient videos, no patient quote on the hero
  (8.1(v), 8.1(xi)). The five clinics, each linked to its Google listing,
  take the place of the reviews band.
- The rating is "4.8/5 Google rating", with no stars and no review count
  (8.3(i)). The figure is `LP_GOOGLE_RATING` in `data/landingV2/record.ts`.
- A consent line under every lead form: `components/ui/ConsentNote.tsx`
  (7.6, the DPDP Act 2023).
- The warning band says "consult a doctor immediately", not "don't wait"
  (8.1(i)).

`tests/lp-pages.spec.ts` holds each page to these.

### Ad-safe copy

These pages are Google Ads destinations. `adSafe.ts` holds one pattern for the
words that Ads flags: cure, guarantee, permanent, best, a success percentage,
PRP, stem cell and cell therapy, regenerative, prolotherapy.

A record that still contains one of them **fails the build**.
`tests/lp-pages.spec.ts` checks the rendered pages against the same pattern.

A rewrite is an exact `[from, to]` pair in the file of the condition. It only
drops words, or says again what the sentence already says. A rewrite that
matches nothing fails the build too. That means the shared copy changed, so
read the rewrite again.

### Imagery

| What | Source |
| --- | --- |
| Hero | The client's banner for the condition, in `/images/lp-<condition>/`. The box shows only the part with the person. So the desktop file is that part, cut at full height. Then the browser draws the box from every pixel. The browser stretches a whole banner about 2.5 times in the box. |
| Condition cards | `/images/cond-*.webp` |
| Treatment cards | The client's five photographs for the condition, in `/images/lp-<condition>/`, stored at 800px as mozjpeg quality 85. The shoulder page has the client's earlier pillar set. A row shows photographs only when every card has one |
| Doctor portraits | `data/doctors.ts` (`/images/doc-*.webp`) |
| Awards | `data/awards.ts` |

## How the replica (`/lp-classic/`) is put together

One template, three data files' worth of content — the pages differ only in
copy and imagery, so `ClassicLandingPage.tsx` takes a single `data` object and
branches nowhere.

```
app/lp-classic/
  layout.tsx                  mounts Sora's CSS variable for this subtree only
  [condition]/page.tsx        route + metadata; noindex

components/landing-classic/
  ClassicLandingPage.tsx      composes the 14 sections in the original's order
  ClassicChrome.tsx           header, footer, section heading
  ClassicSections.tsx         hero, key features, approach, contact details
  ClassicSliders.tsx          process, conditions, treatments, doctors, awards, FAQs
  ClassicTestimonials.tsx     video rail + lightbox
  ClassicLeadForm.tsx         the lead form (appears three times per page)
  ClassicOverlays.tsx         sticky booking tab + modal, exit popup
  ClassicCarousel.tsx         the two carousel primitives
  classic.css                 GENERATED — the ported theme CSS
  carousel.css                replaces what Slick and Swiper contributed
  overlays.css                the few rules the port cannot supply

data/landingClassic.ts        GENERATED — all content for the three pages
scripts/build-classic-css.mjs   regenerates classic.css
scripts/build-classic-data.mjs  regenerates data/landingClassic.ts
```

### The CSS is ported, not rewritten

The original is a vw-scaled layout authored against a 1920px canvas: `.fs-72` is
`3.75vw` — 72px at 1920, 54px at 1440, and a fixed 36px below 767. There are
several hundred such values across five breakpoints. `scripts/build-classic-css.mjs`
pulls the theme's own stylesheets, keeps the rules whose selectors reference a
class these pages actually use, and prefixes every selector with `.lp-classic`.

Re-deriving those numbers by hand is how a pixel-perfect port stops being
pixel-perfect, so they are kept verbatim. Everything is scoped under
`.lp-classic`, so none of it reaches the rest of the site and the site's own
`globals.css` does not reach in.

Two of the sheets the live page links are deliberately skipped:

- **`css/home.css`** — its `<link>` is relative, so it resolves to
  `/lp-<slug>/css/home.css`, which 301s to the homepage HTML. It has never
  applied to these pages. Adopting it would change the design, not copy it.
- **Slick and Swiper** — the carousels are React here, so their layout CSS would
  fight the components. `carousel.css` reproduces the geometry those libraries
  contributed (slide pitch, gutters, the centred-slide offset) from measurements
  of the live page.

### What replaced the jQuery

| Original                                   | Here                                                    |
| ------------------------------------------ | ------------------------------------------------------- |
| Slick (steps, conditions, doctors)         | `TrackCarousel` — `--visible` per breakpoint in CSS      |
| Slick's arrows (off above 1025px)          | Always rendered; `carousel.css` gates them by width      |
| Swiper (testimonials, awards)              | `CenteredCarousel` — loops by rendering the slides ×3    |
| Contact Form 7 → WordPress → Pabbly        | `POST /api/book` → `BOOKING_WEBHOOK_URL`                |
| Popups plugin (5s interstitial)            | `ClassicExitPopup`, same trigger and 1-day suppression   |
| `#loadMoreFAQ` + `.hidden-faq`             | `ClassicFaqs` — first five shown, rest behind "View More" |

### Lead capture and ad attribution

CF7 carried Google Ads attribution in ~12 hidden inputs (`gclid_cf7`,
`campaign_id`, `ad_id`, `keyword`, `device_type`, …), populated by a plugin from
the URL. Those inputs are not reproduced: `lib/attribution.ts` already captures
the same parameters on landing and persists them, which additionally survives a
visitor who lands on one page and converts on another.

Making that equivalent required adding the ValueTrack keys to two allow-lists —
`UTM_KEYS` in `lib/attribution.ts` and `ATTRIBUTION_KEYS` in `lib/booking.ts`.
**They have to move together**: a key missing from the second is a key silently
dropped before it reaches the CRM.

`source` distinguishes the two in-page forms (`lp_hero_form`, `lp_contact_form`)
so the CRM can tell which one converts.

## Regenerating

Both scripts fetch from the live WordPress site. The repo has their output, so a
normal build needs neither them nor network access.

```sh
node scripts/build-classic-css.mjs    # -> components/landing-classic/classic.css
node scripts/build-classic-data.mjs <dir>   # -> data/landingClassic.ts
```

`build-classic-data.mjs` reads `<dir>/lp-*.content.json`, which comes from a
scrape of the live pages. Run it only if the source content changes.

## Fidelity

Measured against the live pages at 1440px and 390px, section by section, with
WP Rocket's `content-visibility: auto` disabled on the original (it collapses
lazy-rendered sections and makes their reported heights meaningless).

75 of the 84 measured section heights are exact. The largest difference
anywhere is **2px** (the two form sections on mobile). One deliberate
departure:

- **The video lightbox's close button is clickable.** The theme positions the
  two bars of the X with `position: fixed` and no offsets, which paints them in
  the right place but leaves the parent zero-height — so on the live site it
  cannot be clicked. `overlays.css` gives it a hit area without moving the bars.

Three faithful reproductions worth knowing about, because they look like bugs
— they are what the live pages do:

- **The conditions cards flip on `:hover` only**, so they have no touch
  equivalent. That is what the live site does.
- **The footer's "Privacy Policy" and "Terms and Conditions" are plain text**,
  not links — `<span>`s on the original. The site has both pages
  (`/privacy-policy/`, `/terms-and-conditions/`) if they should become links.
- **The shoulder-and-neck page's footer blurb is the wrong copy.** Instead of
  "Alleviate is a pain management clinic in Bangalore. / Our aim is to treat
  pain without surgery.", it repeats the form section's heading and paragraph.
  It reads like a CMS slip, so `footerBlurb` is per-page data rather than a
  shared constant. Correcting it is a one-line edit in `data/landingClassic.ts`
  (which `build-classic-data.mjs` would re-introduce on a regeneration).

## A shared fix these pages forced out

`components/ui/HeroBanner.tsx` built its `/_next/image` URLs by hand — it uses
`<picture>` for art direction, which `next/image` cannot do. Those URLs had no
trailing slash, and `next.config.mjs` sets `trailingSlash: true`, so each one
was answered with a 308 to the slashed form. A redirected image subresource is
not merely slower: the redirect is issued against the canonical origin, so off
that origin it fails outright (`net::ERR_SSL_PROTOCOL_ERROR` locally) and the
hero photo silently never decodes.

Every `next/image` on the site already emits `/_next/image/?…`. HeroBanner now
matches. This was **not** specific to these landing pages — the hero photo was
missing on every page using the component (condition, `/lp/`, location, clinic).

## Assets

Everything the pages reference is local, so they do not depend on the WordPress
origin surviving:

- `public/wp-content/uploads/…` — imagery, at its original paths (the same
  convention `scripts/fetch-wp-media.mjs` uses)
- `public/images/lp/…` — the handful of theme assets (`form-bg.jpg`,
  `lotus-img.png`, `location-icon.svg`, and the three icons `classic.css`
  references from `url()`)

**The nine patient testimonial videos are ~46 MB of MP4.** No other video is
tracked in this repo. If that is too much weight, the alternatives are to move
them to a CDN or object store and repoint `data/landingClassic.ts`, or to
re-encode them — the posters and captions are separate fields and would not
change.
