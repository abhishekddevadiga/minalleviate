// Awards & recognitions — sourced from the live site's /awards page.
// One array feeds the /awards page and the Awards band of the home page, the
// condition hub pages and the landing pages.
//
// NMC pass (2026-10-15): the write-ups are cut to what each award is. The
// live page named celebrity and minister presenters and used praise words.
// "Times 40 Under 40" is gone: it honours one doctor as a person, not the
// clinic. REVIEW: no award here has its awarding body's criteria or a full
// date. Every card shows a Placeholder for them until the client supplies
// them.

export type Award = {
  title: string;
  /** Awarding body / publication. */
  org?: string;
  year?: string;
  /** Short plain statement of the award. */
  blurb: string;
  /**
   * The longer write-up for the /awards page.
   *
   * `blurb` is the one-liner the home strip and the /about-us awards section
   * want; this is what the awards page itself needs.
   */
  story?: string[];
  /** Who received it, when a specific doctor is named. */
  received?: string;
  /** Ceremony/feature photo (public/images/*.webp). */
  img?: string;
  /**
   * Alt text for `img` when the title is not enough. For a poster it is the
   * poster's own words. Never add a clinic-name suffix: a screen reader
   * already knows which site it is on.
   */
  imgAlt?: string;
  /** YouTube id — card plays the ceremony clip in an on-site modal (no redirect). */
  youtube?: string;
  /**
   * The image is a certificate or poster, not a photo: its words are the
   * point, so a card shows all of it (contain) and never crops it (cover).
   */
  document?: boolean;
};

export const awards: Award[] = [
  {
    title: "Millennium Brilliance Award",
    org: "Millennium Brilliance Awards",
    year: "2023",
    blurb: "Alleviate Pain Management Centre received the Millennium Brilliance Award in 2023.",
    story: [
      "Alleviate Pain Management Centre received the Millennium Brilliance Award in 2023.",
      "Dr. Swagatesh Bastia, Dr. Faraz Ahmed Syed and Dr. Santoshi Kurada received the award on behalf of the Alleviate team.",
    ],
    received: "Received for Alleviate by Dr. Swagatesh Bastia, Dr. Faraz Ahmed Syed & Dr. Santoshi Kurada",
    // The whole photograph, as on the /lp/ pages (request of 27 Oct 2026).
    // The crop that left out the celebrity presenter (NMC review R9) cut the
    // recipients and the trophy. REVIEW: R9 is open again.
    img: "/images/award-millennium.webp",
  },
  {
    title: "Big FM Health Excellence Award",
    org: "Big FM",
    year: "2023",
    blurb:
      "Awarded in 2023 for work in chronic pain management, sports injury rehabilitation and interventional pain care.",
    story: [
      "Alleviate received the Big FM Health Excellence Award in 2023 for its work in chronic pain management, sports injury rehabilitation and pain management.",
    ],
    // The whole photograph, as on the /lp/ pages (request of 27 Oct 2026). It
    // shows the public figure who presented the award (NMC review R9, open).
    img: "/images/award-bigfm.webp",
  },
  {
    title: "Service Excellence in Pain Management",
    org: "Times of India",
    blurb: "Service Excellence in Pain Management, awarded by the Times of India.",
    story: [
      "Alleviate Pain Management Centers received the Service Excellence in Pain Management award from the Times of India.",
    ],
    youtube: "PlaJNbBR3WU",
  },
  // REVIEW: the "Times Health Excellence Award" card is off every page (NMC
  // review R9). The poster is marked on its own face as an advertorial, a paid
  // health promotional feature, so it is not an award. The client decides if
  // it comes back, for example labelled as a paid feature. The entry stays
  // here for that decision.
  /*
  {
    title: "Times Health Excellence Award",
    org: "Times of India",
    year: "2020-2021",
    blurb:
      "Alleviate is listed for Service Excellence in Pain Management in the Times Health Excellence 2020-21 feature.",
    story: [
      "Alleviate is listed for Service Excellence in Pain Management in the Times Health Excellence 2020-21 feature. The feature is an Optimal Media Solutions initiative that circulated with The Times of India, Bengaluru, on 30 January 2021. The page itself is marked as an advertorial and a health promotional feature.",
    ],
    // A poster of the winners with the award name across the top. Cropped to
    // fill a card, it lost the name.
    img: "/images/awards/timeshealth.webp",
    // The words printed on the poster, as read from the image (B1).
    imgAlt:
      "Times Health Excellence 2020-21 poster. An Optimal Media Solutions initiative, circulated with The Times of India, Bengaluru, Saturday 30 January 2021. An advertorial, health promotional feature. It lists Alleviate Pain Management Clinic for Service Excellence in Pain Management.",
    document: true,
  },
  */
];
