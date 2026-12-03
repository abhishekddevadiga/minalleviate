// The locations as they were before the CMS: the fallback when Sanity is not
// connected, and the source scripts/sanity uses for the one-time import.
// Once Sanity is connected, edit locations in the studio, not here.
import type { Location } from "../locations";
const G = "https://www.google.com/search?q=";

export const localLocations: Location[] = [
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
      "Non-surgical pain clinic in Whitefield, Bengaluru. Expert treatment for knee, back, neck & shoulder pain - no surgery. Book a consultation at Alleviate Whitefield.",
    intro:
      "Alleviate Whitefield brings interventional, non-surgical pain care to the ITPL and Whitefield tech corridor. Our specialists treat chronic knee, back, neck and shoulder pain using image-guided injections and regenerative medicine - helping you avoid surgery and get back to work and life.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Whitefield&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1SDFITjIwsTRINTG0MqgwSkpMMrUwT0tNNTM3SDMzXsSq7ZiTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5msEJ6RWZKalpmakwIAJAQJLVcAAAA`,
    rating: { score: 4.8, count: 122, checkedOn: "2026-10-14" },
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
      "Non-surgical pain clinic in Indiranagar, Bengaluru. Expert care for knee, back, neck & shoulder pain without surgery. Book a consultation at Alleviate Indiranagar.",
    intro:
      "Alleviate Indiranagar offers advanced non-surgical pain management on 100 Ft Road, in the heart of east Bengaluru. From PRP and prolotherapy to nerve blocks and physiotherapy, our team treats the root cause of chronic pain so you can move freely again - without an operation.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Indiranagar&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1NE00NE5MsTSzNDO1MqhINTO0MEhOTjVISbQ0ME1OWsSq45iTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5ms4JmXklkEEk0sAgD3VgAkWAAAAA`,
    rating: { score: 4.8, count: 219, checkedOn: "2026-10-14" },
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
      "Non-surgical pain clinic in Jayanagar, Bengaluru. Expert treatment for knee, back, neck & shoulder pain - no surgery. Book a consultation at Alleviate Jayanagar.",
    intro:
      "Alleviate Jayanagar serves south Bengaluru with non-surgical, interventional pain care from our 4th Block clinic. Our pain specialists use precise, image-guided treatments and regenerative medicine to relieve chronic joint and spine pain and restore your mobility - surgery-free.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Jayanagar&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1NDWwME42NjdIMUyxMqhIszRKMkw1NkxNTjIwNTRKXsSq5ZiTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5ms4JVYCRJLLAIA05_ceFYAAAA`,
    rating: { score: 4.6, count: 165, checkedOn: "2026-10-14" },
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
      "Non-surgical pain clinic in Sadashivanagar, Bengaluru. Expert care for knee, back, neck & shoulder pain without surgery. Book at Alleviate Sadashivanagar.",
    intro:
      "Alleviate Sadashivanagar delivers non-surgical pain management from our Sankey Road clinic in central Bengaluru. We treat chronic knee, back, neck and shoulder pain with modern interventional techniques - targeting the source of the pain and helping you avoid surgery.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic+Sadashiva+Nagar`,
    rating: { score: 4.8, count: 204, checkedOn: "2026-10-14" },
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
      "Non-surgical pain clinic in Dasarahalli, Bengaluru. Expert treatment for knee, back, neck & shoulder pain - no surgery. Book at Alleviate Dasarahalli.",
    intro:
      "Alleviate Dasarahalli brings expert non-surgical pain care to north-west Bengaluru on Tumkur Road. Our specialists treat chronic pain with image-guided injections, regenerative medicine and physiotherapy - a proven alternative to surgery for lasting relief.",
    googleUrl: `${G}Alleviate+Pain+Management+Clinic,+Dasarahalli&stick=H4sIAAAAAAAA_-NgU1I1qDBOSkw1sjQ0tjBOtjBMNjG3MqgwNTBJTUpJMjZNtjBLNjG2WMSq65iTk1qWmViSqhCQmJmn4JuYl5iempuaV6LgnJOZl5mso-CSWJxYlJiRmJOTCQAGlnBsWQAAAA`,
    rating: { score: 4.7, count: 258, checkedOn: "2026-10-14" },
  },
];
