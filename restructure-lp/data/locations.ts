export type Location = {
  /** URL slug — the flat root subfolder, e.g. "/whitefield/". Lock with SEO
   * before publishing (brief §3: "one wrong link is dangerous"). */
  slug: string;
  name: string;
  area: string;
  /** Full postal address for local-SEO / NAP consistency — the one-line form
   * the footer and /our-clinics render. Composed from `street` + pincode. */
  address: string;
  /** Street line only, no city/state/pin — those are rendered around it in the
   * NAP block and the PostalAddress JSON-LD. Lifted from data/clinics.ts, which
   * carries the addresses scraped from the live site. */
  street: string;
  postalCode: string;
  /** The branch's own line, not the site-wide marketing number in data/site.ts. */
  phone: string;
  phoneHref: string;
  /** Opening times. Days are site-wide — see DAYS below; no per-branch day data
   * exists anywhere in the repo. */
  hours: string;
  /** One-line meta description + a short unique intro paragraph per branch, so
   * the location pages don't read as duplicate content. */
  metaDesc: string;
  intro: string;
  /**
   * The clinic's Google Business listing (a Google search deep-link with a
   * `stick` entity token — public and stable, no session params). Lands on the
   * knowledge panel where the rating + reviews live.
   */
  googleUrl: string;
  /**
   * Google Place ID for the clinic's Business Profile. Fill these in to unlock
   * one-tap "leave a review" deep-links (Playbook §10). Optional.
   */
  placeId?: string;
  /**
   * This branch's OWN Google rating. Optional. Set on every branch on
   * 2026-10-14, read off each Google Maps listing (the score and the count
   * of ratings beside it). Read them again when `checkedOn` gets old.
   *
   * The branch and clinic pages print this score, with the Google G, no stars
   * and no count (NMC 8.3(i)). They emit no AggregateRating markup (N51): a
   * clinic must not mark up its own rating. Until a branch has a score, the
   * pages print nothing, never the site-wide figure as if it were the branch's.
   *
   * There is no Places API key in this project, so these cannot be fetched.
   * They have to be read off each branch's Google Business Profile by hand, or
   * a GOOGLE_PLACES_API_KEY added and a fetch script written.
   */
  rating?: BranchRating;
  /**
   * Where the clinic is, for the map on the landing pages
   * (scripts/build-clinic-map.mjs). Looked up in OpenStreetMap Nominatim on
   * 19 Oct 2026 from the address. Good to a street, which is more than a map
   * of the whole city can show.
   */
  pin: { lat: number; lng: number };
};

/** A branch's own Google rating, read off its Business Profile. */
export type BranchRating = {
  /** e.g. 4.9 — the score as Google shows it. */
  score: number;
  /** Number of ratings behind that score. */
  count: number;
  /** ISO date the figures were read, so staleness is visible. */
  checkedOn: string;
};

const G = "https://www.google.com/search?q=";

/** Opening days. Site-wide: no branch publishes its own day range anywhere. */
export const DAYS = "Monday - Saturday";

export const locations: Location[] = [
  {
    slug: "whitefield",
    name: "Whitefield",
    area: "ITPL Main Road, Whitefield",
    address: "No.403-404, Prime Square, Whitefield Main Rd, Sathya Sai Layout, Whitefield, Bengaluru, Karnataka 560066",
    street: "No.403-404, Prime Square, Whitefield Main Rd, Sathya Sai Layout",
    postalCode: "560066",
    phone: "+91 88672 61761",
    phoneHref: "tel:+918867261761",
    hours: "9 am - 8 pm",
    metaDesc:
      "Non-surgical pain clinic in Whitefield, Bengaluru. Assessment and treatment for knee, back, neck and shoulder pain. Book a consultation at Alleviate Whitefield.",
    intro:
      "Alleviate Whitefield offers interventional, non-surgical pain care to the ITPL and Whitefield tech corridor. Our specialists see people with chronic knee, back, neck and shoulder pain, and use image-guided injections and regenerative medicine where the diagnosis calls for them.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Whitefield&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1SDFITjIwsTRINTG0MqgwSkpMMrUwT0tNNTM3SDMzXsSq7ZiTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5msEJ6RWZKalpmakwIAJAQJLVcAAAA`,
    rating: { score: 4.8, count: 122, checkedOn: "2026-10-14" },
    pin: { lat: 12.97277, lng: 77.7507 },
  },
  {
    slug: "indiranagar",
    name: "Indiranagar",
    area: "100 Ft Road, Indiranagar",
    address: "No. 764, 2nd Floor, 100 Feet Rd, above Superdry Store, Appareddipalya, Indiranagar, Bengaluru, Karnataka 560038",
    street: "No. 764, 2nd Floor, 100 Feet Rd, above Superdry Store, Appareddipalya",
    postalCode: "560038",
    // verify: data/clinics.ts gives this number to Indiranagar, but the refund
    // policy page gives it to Sadashivanagar (and Indiranagar 8296757482).
    phone: "+91 99006 98441",
    phoneHref: "tel:+919900698441",
    hours: "9:30 am - 7 pm",
    metaDesc:
      "Non-surgical pain clinic in Indiranagar, Bengaluru. Assessment and treatment for knee, back, neck and shoulder pain. Book at Alleviate Indiranagar.",
    intro:
      "Alleviate Indiranagar offers non-surgical pain management on 100 Ft Road, in east Bengaluru. Depending on the diagnosis, a plan may include nerve blocks, injections and physiotherapy. The team looks for the cause of the pain before it recommends treatment.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Indiranagar&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1NE00NE5MsTSzNDO1MqhINTO0MEhOTjVISbQ0ME1OWsSq45iTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5ms4JmXklkEEk0sAgD3VgAkWAAAAA`,
    rating: { score: 4.8, count: 219, checkedOn: "2026-10-14" },
    pin: { lat: 12.9716, lng: 77.6412 },
  },
  {
    slug: "jayanagar",
    name: "Jayanagar",
    area: "4th Block, Jayanagar",
    address: "No.129/1, Ground floor, 33rd Cross, 11th Main Rd, 4th Block, Jayanagar, Bengaluru, Karnataka 560011",
    street: "No.129/1, Ground floor, 33rd Cross, 11th Main Rd, 4th Block",
    postalCode: "560011",
    phone: "+91 80236 14888",
    phoneHref: "tel:+918023614888",
    hours: "9 am - 8 pm",
    metaDesc:
      "Non-surgical pain clinic in Jayanagar, Bengaluru. Assessment and treatment for knee, back, neck and shoulder pain. Book a consultation at Alleviate Jayanagar.",
    intro:
      "Alleviate Jayanagar serves south Bengaluru with non-surgical, interventional pain care from its 4th Block clinic. Our pain specialists use image-guided treatments and regenerative medicine where the diagnosis calls for them, with rehabilitation for joint and spine pain.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Jayanagar&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1NDWwME42NjdIMUyxMqhIszRKMkw1NkxNTjIwNTRKXsSq5ZiTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5ms4JVYCRJLLAIA05_ceFYAAAA`,
    rating: { score: 4.6, count: 165, checkedOn: "2026-10-14" },
    pin: { lat: 12.92899, lng: 77.58614 },
  },
  {
    slug: "sadashivanagar",
    name: "Sadashivanagar",
    area: "Sankey Road, Sadashivanagar",
    // verify: three addresses exist for this branch — Sankey Rd/560003
    // (data/clinics.ts, used here), Sankey Road/560080 (this file, previously)
    // and 15th Cross Rd/560080 (the contact-us page).
    address: "No.9, 19/1, Ground Floor, Sankey Rd, behind Indian Bank, Armane Nagar, Bengaluru, Karnataka 560003",
    street: "No.9, 19/1, Ground Floor, Sankey Rd, behind Indian Bank, Armane Nagar",
    postalCode: "560003",
    // verify: see the Indiranagar note above — the two branches' numbers are
    // swapped between data/clinics.ts and the refund policy page.
    phone: "+91 90082 75170",
    phoneHref: "tel:+919008275170",
    hours: "10 am - 7 pm",
    metaDesc:
      "Non-surgical pain clinic in Sadashivanagar, Bengaluru. Assessment and treatment for knee, back, neck and shoulder pain. Book at Alleviate Sadashivanagar.",
    intro:
      "Alleviate Sadashivanagar offers non-surgical pain management from its Sankey Road clinic in central Bengaluru. We assess knee, back, neck and shoulder pain to find the source, and use interventional techniques where the diagnosis calls for them.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Sadashiva+Nagar`,
    rating: { score: 4.8, count: 204, checkedOn: "2026-10-14" },
    pin: { lat: 13.00568, lng: 77.58059 },
  },
  {
    slug: "dasarahalli",
    name: "Dasarahalli",
    area: "Tumkur Road, Dasarahalli",
    address: "No.39/2, Tumkur Rd, above Adhishwar Electroworld, T. Dasarahalli, Bengaluru, Karnataka 560057",
    street: "No.39/2, Tumkur Rd, above Adhishwar Electroworld, T. Dasarahalli",
    postalCode: "560057",
    phone: "+91 84949 73146",
    phoneHref: "tel:+918494973146",
    hours: "10 am - 7 pm",
    metaDesc:
      "Non-surgical pain clinic in Dasarahalli, Bengaluru. Assessment and treatment for knee, back, neck and shoulder pain. Book at Alleviate Dasarahalli.",
    intro:
      "Alleviate Dasarahalli offers non-surgical pain care in north-west Bengaluru on Tumkur Road. Our specialists treat pain with image-guided injections, regenerative medicine and physiotherapy, depending on the diagnosis.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic,+Dasarahalli&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1sjQ0tjBOtjBMNjG3MqgwNTBJTUpJMjZNtjBLNjG2WMSq65iTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5mso-CSWJxYlJiRmJOTCQAGlnBsWQAAAA`,
    rating: { score: 4.7, count: 258, checkedOn: "2026-10-14" },
    pin: { lat: 13.04326, lng: 77.51255 },
  },
];

/** Look up a location by slug. */
export function locationBySlug(slug: string): Location | undefined {
  return locations.find((l) => l.slug === slug);
}

/** The other four branches — for the "our other clinics" strip. */
export function otherLocations(slug: string): Location[] {
  return locations.filter((l) => l.slug !== slug);
}

/** Look up a clinic's Google listing by name (falls back to the first). */
export function googleUrlFor(name: string): string {
  return (locations.find((l) => l.name === name) ?? locations[0]).googleUrl;
}

/** The search both map links use, so the embedded pin and the directions agree. */
const mapsQuery = (l: Location) => encodeURIComponent(`Alleviate Pain Clinic ${l.name}, ${l.area}, Bangalore`);

/** Google Maps directions link (search-based until Place IDs are added). */
export function mapsHref(l: Location): string {
  return `https://www.google.com/maps/search/?api=1&query=${mapsQuery(l)}`;
}

/**
 * The same search as a map that can sit in an iframe, for the branch page's
 * "Come see us" section. next.config.mjs allows www.google.com in frame-src.
 *
 * ponytail: the key-free embed is not one of Google's documented APIs and can
 * change. With an API key, the official Maps Embed API is
 * `https://www.google.com/maps/embed/v1/place?key=<key>&q=<query>`.
 */
export function mapEmbedSrc(l: Location): string {
  return `https://www.google.com/maps?q=${mapsQuery(l)}&output=embed`;
}

/** Link to the clinic's Google listing (rating + reviews live here). */
export function reviewHref(l: Location): string {
  return l.googleUrl;
}
