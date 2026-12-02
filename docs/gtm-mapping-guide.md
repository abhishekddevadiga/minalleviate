# GTM Conversion Mapping Guide — Alleviate Landing Pages

This is for whoever manages **Google Tag Manager** and the **Google Ads / Meta** conversions. The website already pushes clean events into the `dataLayer`. Your job is to listen for those events in GTM and fire the conversions you've already set up. **No developer or code change is needed after the container ID is live.**

---

## One-time setup (developer does this once)

The GTM container ID — **`GTM-TC6R27W`** for Alleviate — is set on the site as the `NEXT_PUBLIC_GTM_ID` environment variable and deployed. Once that's live, everything below is done by you in the GTM web UI — publish and it's live in seconds.

To confirm it's working: install the **Tag Assistant** / GTM Preview mode, open a landing page, and you should see `gtm.js` load and the events below fire as you click.

---

## The events the site sends

Every button and the form push a named event into the `dataLayer`. These fire on **all pages**, including the `/lp/...` landing pages.

| Event name (`event`) | Fires when | Extra data sent |
|---|---|---|
| `book_completed` | **Form submitted** — also fires again when the `/thank-you` page loads | `location`, `page` |
| `book_click` | Booking form is opened (button tapped) | `location`, `page` |
| `call_click` | Any "Call" button tapped | `location`, `page` |
| `whatsapp_click` | Any "WhatsApp" button tapped | `location`, `page` |

- `page` = the page path, e.g. `/lp/knee-pain` — use it if you want per-campaign conversions.
- `location` = where on the page the button was, e.g. `hero`, `sticky_bar`, `final_cta`, `thank_you`.

There is also a dedicated **thank-you URL: `/thank-you`** — the form redirects here after a successful submit. This is the most reliable place to count a lead (see Recommended setup).

---

## Recommended mapping

**Primary conversion (a booking/lead):** count it on the thank-you page, not just the button.

### Google Ads — Lead / Booking

1. **Triggers → New →** Trigger type **Page View** (or *DOM Ready*).
   - Fire on: **Page Path** `contains` `/thank-you`.
   - Name it `PV - Thank You`.
2. **Tags → New →** **Google Ads Conversion Tracking**.
   - Enter your existing **Conversion ID** and **Conversion Label** (from the Google Ads conversion action you already created).
   - Trigger: `PV - Thank You`.
3. **Submit → Publish.**

> Alternative if you prefer event-based: use a **Custom Event** trigger with Event name `book_completed` instead of the Page View trigger. Both work; the `/thank-you` page view is the sturdier one.

### Meta — Lead

1. Make sure the **Meta Pixel** base tag is in the container (Tags → New → *Meta Pixel*, or the Facebook Pixel template, with your Pixel ID, trigger **All Pages** / *Initialization*).
2. **Tags → New →** Meta Pixel **event** tag → Standard event **`Lead`**.
   - Trigger: `PV - Thank You` (same trigger as above).
3. **Submit → Publish.**

### Call & WhatsApp conversions

Repeat the pattern with **Custom Event** triggers:

| Conversion | Trigger type | Event name |
|---|---|---|
| Google Ads *Phone call* / Meta *Contact* | Custom Event | `call_click` |
| Google Ads *WhatsApp* / Meta *Contact* | Custom Event | `whatsapp_click` |

Point your existing Google Ads conversion actions and/or Meta `Contact` events at these triggers.

---

## Notes

- **Don't double-count:** `book_completed` fires on form submit *and* on the `/thank-you` page load. Pick **one** — the `/thank-you` Page View trigger is recommended, so trigger the Ads/Meta lead conversion on the page view only.
- **Landing pages are `noindex`** and get their traffic from ads — that's intended. GTM still runs on them normally.
- To read the values in GTM, create **Data Layer Variables** named `page` and `location` if you want to segment conversions by campaign or button position.
- Any future change (new conversion, new event, remarketing tag, edit what counts) is done here in GTM — no site redeploy.

---

**Handoff summary:** container ID goes in the site once → from then on, all conversion mapping for both Google Ads and Meta is self-serve in Tag Manager, using the four event names above and the `/thank-you` page.
