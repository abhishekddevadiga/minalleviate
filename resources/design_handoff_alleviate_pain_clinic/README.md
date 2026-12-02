# Handoff: Alleviate Pain Clinic — Website

## Overview
A marketing website for **Alleviate Pain Clinic**, a non-surgical / interventional pain-management practice with 5 clinics across Bangalore. The site's job is to let a visitor **self-identify their pain area**, understand the clinic's **non-surgical treatment options**, build **trust** (doctors, fellowship, testimonials), and **book an appointment**.

There is a **main home page** plus **3 condition landing pages** (Knee, Shoulder, Back & Spine) that share the same visual system.

## About the Design Files
The files in this bundle (`*.dc.html`) are **design references created in HTML** — prototypes that show the intended look, copy, and behavior. They are **not** production code to ship as-is. They use a small in-house templating runtime (`<x-dc>`, `{{ }}` holes, `<sc-for>`, `image-slot`) that you should **not** reproduce.

**Your task:** recreate these designs in the target codebase's environment using its established patterns and libraries (React/Next, Vue, Astro, plain HTML — whatever the project uses). If there is no existing codebase, **Next.js + React + Tailwind (or CSS Modules)** is a good default for a marketing site like this. Treat the HTML as the source of truth for layout, spacing, color, type, and copy.

## Fidelity
**High-fidelity (hifi).** Colors, typography, spacing, radii, and shadows are final. Recreate the UI pixel-accurately. All exact values are in the **Design Tokens** section below.

---

## Design Tokens

### Colors
| Token | Hex | Usage |
|---|---|---|
| Azure / brand deep | `#234654` | Primary dark brand color — headings, dark sections, icon chips, primary text |
| Teal / brand mid | `#3a8191` | Header background, eyebrow labels, accent italic words, links |
| Lime / accent | `#d2fba4` | CTA buttons, highlight swipe, badges, star ratings, "arrow" circle chips |
| Lime hover | `#bfec8e` | Hover state for lime CTAs |
| Ink / near-black | `#2c2c2c` | Body text, top bar bg, footer bg, CTA button text |
| Charcoal (reviews) | `#141414` | Dark testimonial section background |
| Cream page | `#f7f5f0` | Alternating section background (how-it-works, team, video, locations) |
| Cream hero | `#f7f5f0` | Hero background (premium theme) |
| White | `#ffffff` | Default section bg, cards |
| Card border | `#e3e0d5` | 1px borders on all cards |
| Warm border alt | `#e9ede2` | Large step-number watermark color |
| Body muted | `#5c6b70` | Paragraph body text on light bg |
| Muted 2 | `#66767c` | Secondary captions |
| Icon chip bg | `#e3eeea` / `#e9efe9` | Soft mint circle/rounded backgrounds behind icons |
| Footer text | `#aebfc5` | Footer body text |
| Top-bar text | `#c6d4d8` | Top utility bar text |

### Typography
Three font families:
- **Canela** (serif display) — used for `h1`/`h2`, italic accent words, and large stat numbers. Weights used: Thin (100–300), Light/Regular/Medium (up to ~500). Italic variants used heavily for accent words.
- **Circular Std** (geometric sans) — used for `h3`/`h4`, buttons, eyebrow labels, body UI, stat numbers in dark theme. Weights: Book (400), Medium (401+), Bold.
- **DM Sans** — fallback for Circular Std (Google Font). **Playfair Display** — fallback for Canela (Google Font). "Tom's Handwritten"/Caveat available but not currently used on these pages.

Font stacks as written:
- Display: `'Canela','Playfair Display',serif`
- UI/sans: `'Circular Std','DM Sans',sans-serif`

Type scale (desktop):
| Element | Size | Weight | Family | Notes |
|---|---|---|---|---|
| Hero `h1` | 56px | 400 | Circular Std | line-height 1.06; letter-spacing -.2px |
| Section `h2` | 40–44px | **500** (global `h2` override) | Canela | letter-spacing -1px to -.2px |
| CTA band `h2` | 38px | 300–500 | Canela | |
| Card `h3` | 18–24px | 500–700 | Circular Std (or Canela on trust cards) | |
| Eyebrow label | 13px | 500–700 | Circular Std | uppercase, letter-spacing 2.5px, color `#3a8191` |
| Body `p` | 15–19px | 400 | Circular Std | line-height 1.6–1.7, color `#5c6b70` |
| Big stat number | 32–34px | 500 (Canela) / 800 (Circular dark) | | |
| Step watermark number | 38px | 800 | Circular Std | color `#e9ede2` |

> Note: `h2` has a **global weight override to 500** — all section headings render at weight 500 regardless of inline weight. Preserve this.

### Accent-word treatment ("Healing" highlight)
Italic Canela words get an accent style. The hero word **"Healing"** additionally has a **lime highlighter swipe** behind the lower part of the word:
```css
font-family:'Canela','Playfair Display',serif;
font-style:italic; font-weight:600; font-size:1.18em; color:#3a8191;
background-image: linear-gradient(transparent 80%, #d2fba4 80%, #d2fba4 92%, transparent 92%);
background-repeat: no-repeat;
padding: 0 .08em;
```
This produces a thin lime band across the 80%–92% vertical band of the text (a marker underline that does not cover the letters).

### Spacing / layout
- Content max-width: **1200px** (team/video use 1240px), horizontal padding **24px**.
- Section vertical padding: **88px** top/bottom on light content sections; 56–84px on band/CTA sections.
- Card padding: 26–30px. Card radius: **16–20px**. Button radius: **10–11px** (pills use 100px).
- Grid gaps: 18–26px.

### Shadows
- Card rest: `0 10px 26px rgba(35,70,84,.05)` — `0 10px 30px rgba(35,70,84,.06)`
- Card hover: `0 14px 30px rgba(35,70,84,.12)` — `0 20px 44px rgba(35,70,84,.14)`, plus `translateY(-3px to -7px)`
- Lime CTA: `0 6px 16px rgba(210,251,164,.35)` / `0 10px 24px rgba(210,251,164,.32)`
- Floating hero card: `0 18px 40px rgba(0,0,0,.28)`, hero image: `0 30px 60px rgba(0,0,0,.35)`

### Border radius
Cards 16–20px · buttons 10–11px · pills/badges 100px · icon chips 11–14px · circle chips 50%.

---

## Screens / Views

### Home page (`Alleviate Pain Clinic.dc.html`)
Ordered top→bottom. Sticky header + top bar stay pinned.

1. **Top utility bar** — `#2c2c2c` bg. Left: phone `+91 96202 44761` (phone icon) + clinic list (`Whitefield · Indiranagar · Jayanagar · Sadashivanagar · Dasarahalli`, hidden on mobile). Right: "Chat on WhatsApp" (green WhatsApp glyph). 13.5px text.
2. **Header** — `#3a8191` teal bg, sticky. Left: white logo (`images/logo-white.png`, 44px tall). Center nav (desktop): Home (lime), Conditions, Treatments, How It Works, Doctors, Clinics — hover turns lime `#d2fba4`. Right: lime "Book Appointment" button. **Mobile (<900px):** nav + button hide, hamburger appears; tapping toggles a full-width teal dropdown menu with all links + a lime Book button.
3. **Hero** — cream `#f7f5f0`. Two columns (flex, wraps at ~900px). Left: pill badge "THE NON-SURGICAL PAIN EXPERTS" (white, lime dot) → `h1` "Where Pain Ends / and *Healing* Begins." (Circular Std 400, 56px; "Healing" = Canela italic + lime highlight swipe) → subhead → rating chip (5 lime stars + "**4.9/5** · rated by 1,200+ patients") → two CTAs: **primary lime "Book an Appointment"**, then **outline "Explore Conditions We Treat"** → 3 stat blocks (15k+ Patients Treated · 5 Clinics in Bangalore · 100% Non-Surgical Focus) separated by 1px dividers. Right: rounded hero image (440px tall) with a floating white card "Cure Without Surgery / Regenerative & minimally invasive" (gentle float animation).
4. **Credibility strip** — `#2c2c2c` bg, 4 check-marked items: Interventional Pain Medicine · Regenerative Therapies (PRP · Prolo · Stem Cell) · Ultrasound-Guided Precision · Fellowship-Trained Specialists.
5. **Conditions** (`#conditions`) — white. Eyebrow "Conditions We Treat", `h2` "Where Does It Hurt?". **5-column grid** of 10 condition cards (Back, Neck, Shoulder, Knee, Elbow, Hand & Wrist, Hip, Foot & Ankle, Headaches, Chronic Pain). Each: mint circle (70px) with a body-region line icon (a small pulsing dot marks the affected area) + label. Back/Shoulder/Knee link to their sub-pages. Hover lifts card. Grid → 3 cols @900, 2 cols @600.
6. **"Cure Without Surgery" band** — `#234654` dark. Eyebrow "At Alleviate" + `h2` "We Believe in Cure — *Without Surgery*" (lime italic) + white "See How We Treat Pain →" button.
7. **Regenerative Treatments** (`#treatments`) — white. Eyebrow + `h2` "Discover the Future of Healing". **3-column grid**: Platelet-Rich Plasma, Prolotherapy, Stem Cell Therapy. Each card = image (190px) + dark rounded icon chip + h3 + body.
8. **How It Works** (`#how`) — cream. `h2` "Your Journey to Pain-Free Living". **4-column grid** of numbered steps (01–04, big `#e9ede2` watermark number top-right): Book a Consultation · Accurate Diagnosis · Personalised Treatment · Recovery & Follow-up. Each with dark icon chip.
9. **Why Patients Trust Us** (`#trust`) — white. `h2` "Why Patients *Trust Us*". **3-column grid**: image (280px) with a lime circular "arrow" badge bottom-right, then Canela h3 + body. Titles: Minimally Invasive, Faster Recovery, Personalized Plans.
10. **About** (`#about`) — **lime `#d2fba4` bg**. Left image (420px rounded), right: eyebrow + `h2` "The Non-Surgical *Pain Experts*" + paragraph + 3 checkmark bullets.
11. **Team** (`#team`) — cream. Header + "Meet the Team" pill button. **Horizontal carousel** of doctor cards (360px wide, 440px tall) with prev/next circular buttons; each card = photo + floating white info card (name + qualifications + "View profile →"). 9 doctors (see Content).
12. **Fellowship** (`#fellowship`) — white. `h2` "Pain Alleviation Fellowship". **2-column** split cards (image left 200px, text right); links pinned to card bottom. On mobile the image stacks above text.
13. **Video Testimonials** — cream. `h2` "*Happy* Patients". Horizontal carousel of 6 portrait video thumbnails (280×340) each with a play-button overlay; prev/next buttons.
14. **Written Reviews** — `#141414` with a background photo + dark gradient overlay. `h2` italic "Real Relief. Real Stories." **3-column grid** of glassy review cards (name, quote, 5 lime stars, person icon in lime circle).
15. **Locations** (`#locations`) — cream. `h2` "5 Clinics Across Bangalore". **5-column grid** of clinic cards (map-pin icon chip, name, area, "Get Directions →" pinned to bottom).
16. **Contact / CTA** (`#contact`) — `#234654`. Centered `h2` "Ready to Live Pain-Free?" + subhead + two buttons: white phone button `+91 96202 44761`, lime "Book an Appointment".
17. **Footer** — `#2c2c2c`. 4 columns (`1.6fr 1fr 1fr 1.2fr`): logo + blurb · Explore links · Conditions links · Our Clinics + phone. Bottom bar: "© 2026 Alleviate Pain Clinic..." + "Privacy Policy · Terms of Service".

### Condition sub-pages (`Knee Pain`, `Shoulder Pain`, `Back and Spine Pain`)
Same header/footer/visual system, focused on a single condition. Open the files to read their exact section structure and copy (they follow the same tokens and component patterns as the home page).

---

## Interactions & Behavior
- **Sticky header + top bar** (`position:sticky; top:0; z-index:60`).
- **Mobile menu:** hamburger < 900px toggles a dropdown; tapping any item closes it.
- **Hover states:** nav links → lime; cards lift (`translateY(-3 to -7px)`) with deeper shadow (transition ~.28s `cubic-bezier(.22,.61,.36,1)`); lime buttons darken to `#bfec8e`; outline button gets faint teal fill; buttons scale to .95 on press.
- **Scroll reveal:** sections fade + rise (`translateY(36px)→0`, .7s) via IntersectionObserver; grid children stagger in (~.09s step). Respect `prefers-reduced-motion` (skip reveal). Include a safety timeout that forces everything visible after ~4s.
- **Carousels** (team, videos): prev/next buttons translate a flex track by a fixed card+gap width; clamp index between 0 and (count − visible). Team card step = 384px, video step = 298px, doctor visible = 3, videos visible = 4.
- **Floating hero card:** gentle 5s vertical float (`apc-float`), and condition icons have a pulsing dot/ring (`apc-ping` / `apc-dotpulse`, 2.2s).
- **Anchors:** nav + CTAs jump to in-page section ids (`#conditions`, `#treatments`, `#how`, `#team`, `#locations`, `#contact`). Condition cards + footer link to the sub-pages.

## State Management
Minimal — all client-side UI state:
- `menuOpen` (bool) — mobile nav open/closed.
- `doc` (int) — doctor carousel index (0…doctors.length−3).
- `vid` (int) — video carousel index (0…videos.length−4).
No data fetching; content is static. In production, doctors/reviews/locations/conditions are natural candidates for a CMS or a local data file.

## Responsive Behavior
- **≤900px:** header collapses to hamburger; 5-col→3, 4-col→2, 3-col→2 grids; footer 4-col→2-col.
- **≤600px:** 5-col→2, 4/3-col→1; hero stacks with reduced top padding (70px→30px); top-bar clinic list hidden; fellowship split-cards stack image over text; `h1`→38px, `h2`→29px; section padding→58px.

## Design Tokens — quick copy (CSS variables)
```css
:root{
  --azure:#234654; --teal:#3a8191; --lime:#d2fba4; --lime-hover:#bfec8e;
  --ink:#2c2c2c; --charcoal:#141414; --cream:#f7f5f0; --white:#ffffff;
  --card-border:#e3e0d5; --body:#5c6b70; --muted:#66767c; --footer:#aebfc5;
  --mint:#e3eeea;
  --font-display:'Canela','Playfair Display',serif;
  --font-sans:'Circular Std','DM Sans',sans-serif;
  --maxw:1200px; --pad:24px; --section-y:88px;
  --radius-card:18px; --radius-btn:11px;
}
```

## Assets
All in `assets/` in this bundle:
- **Fonts** (`assets/fonts/`): Canela (`.otf`, multiple weights + italics), Circular Std (`.woff2`/`.ttf`). These are **licensed commercial fonts** — confirm the client has a valid web license before shipping. Google Font fallbacks (DM Sans, Playfair Display) are already wired.
- **Images** (`assets/images/`): `logo-white.png` (header/footer), `hero.jpeg`, `doctor-1..3.png` (reused across the 9-doctor carousel), `trust-1..3.jpeg`, `stories-bg.jpeg`. Photos are stand-ins / drag-drop placeholders — replace with the client's real clinic and doctor photography.
- **Icons:** all inline SVG (Feather-style stroke icons), no icon-font dependency. Copy the SVG paths from the HTML.

## Files
- `assets/home/Alleviate Pain Clinic.dc.html` — home page
- `assets/home/Knee Pain.dc.html`, `Shoulder Pain.dc.html`, `Back and Spine Pain.dc.html` — condition pages
- `assets/fonts/`, `assets/images/` — fonts & imagery
- Standalone, fully-inlined previews (open directly in a browser to see the finished design): the `*(final).html` files in the project root.

> Reminder: the `.dc.html` files depend on an in-house runtime (`support.js`) and template syntax that you should **not** carry over. Read them for structure, copy, and exact style values; rebuild with the target stack's own components.
