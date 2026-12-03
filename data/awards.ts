// Awards & recognitions — sourced from the live site's /awards page.
// One array feeds the /awards page, the homepage Awards section, and the
// WhyChooseUs awards strip on condition pages.

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/awards.json";
export type Award = {
  title: string;
  /** Awarding body / publication. */
  org?: string;
  year?: string;
  /** Short original summary — kept concise (not copied from the source page). */
  blurb: string;
  /**
   * The full write-up from the live /awards page, verbatim.
   *
   * `blurb` is the one-liner the home strip and the /about-us awards section
   * want; this is what the awards page itself needs — the old page gives each
   * award two to four paragraphs naming who presented it and who received it,
   * and that detail is the whole point of an awards page.
   */
  story?: string[];
  /** Who received it, when a specific doctor is named. */
  received?: string;
  /** Ceremony/feature photo (public/images/*.webp). */
  img?: string;
  /** YouTube id — card plays the ceremony clip in an on-site modal (no redirect). */
  youtube?: string;
};

export const awards: Award[] = fromCms(cms, "awards", [
  {
    title: "Millennium Brilliance Award",
    org: "Millennium Brilliance Awards",
    year: "2023",
    blurb:
      "Recognised for excellence and impact in pain management. The award was presented by actress and producer Malaika Arora at the 2023 ceremony.",
    // The source splits the last sentence across two <p> tags mid-clause
    // ("With immense pride," / "we announce that…"); joined here, since two
    // paragraphs breaking a sentence in half reads as a rendering fault.
    story: [
      "We are thrilled and honored to receive the prestigious Millennium Brilliance Award 2023 for Alleviate Pain Management Centre! It’s an incredible moment for us to be recognized for our dedication to alleviating pain and making a positive impact on people’s lives.",
      "The chief guest for the evening was none other than the immensely talented Indian actress and producer, Malaika Arora! Her presence made the event even more special and inspiring. The Millennium Brilliance Awards 2023 provided a platform to celebrate and acknowledge outstanding individuals and organizations who have excelled and brought about positive change in their respective fields. Heartfelt thanks to everyone who has supported us on this journey! We couldn’t have achieved this without the hard work and dedication of our incredible team.",
      "Dr. Swagatesh Bastia and Dr. Faraz Ahmed Syed, & Dr. Santoshi Kurada representing the whole team of Alleviate, graciously received the award from Malaika Arora! Their dedication and expertise exemplify the spirit of our entire organization. At Alleviate Pain Management Centre, we remain committed to our mission of providing top-notch pain management solutions, non-surgical treatments, and regenerative therapies to improve the quality of life for our patients. With immense pride, we announce that we have expanded to four locations in Bangalore: Jayanagar, Indiranagar, Dasarahalli, and Sadashiv Nagar, and we’re opening our new center in Whitefield soon. Additionally, we have also established a presence in Punjab! To all our patients, we take this opportunity to thank you from the bottom of our hearts. Your trust and support have been the driving force behind our success. This recognition will only fuel our passion to strive for excellence in our services, and we are more motivated than ever to continue making a difference in the lives of those seeking relief from pain.",
    ],
    received: "Received for Alleviate by Dr. Swagatesh Bastia, Dr. Faraz Ahmed Syed & Dr. Santoshi Kurada",
    img: "/images/award-millennium.webp",
  },
  {
    title: "Big FM Health Excellence Award",
    org: "Big FM",
    year: "2023",
    blurb:
      "Honoured for outstanding contribution in chronic pain management, sports-injury rehabilitation and interventional pain care - presented by the Karnataka Agriculture Minister, Sri N. Cheluvarayaswamy.",
    story: [
      "We are truly grateful for this recognition of our outstanding contributions in the fields of chronic pain management, sports injuries rehabilitation, and pain management. This award reflects our unwavering commitment to improving the lives of individuals suffering from pain and discomfort.",
      "At Alleviate, we believe in holistic and compassionate care, and this accolade motivates us to continue our journey towards excellence in the healthcare industry.",
      "We want to thank our incredible team of dedicated professionals who have been instrumental in achieving this milestone, as well as our valued patients and supporters who have placed their trust in us.A special thank you to Sri N. CHELUVARAYASWAMY, Karnataka Agriculture Minister, for presenting us with this honor. Stay tuned as we continue our mission to alleviate pain and promote a healthier, pain-free lifestyle for all.",
    ],
    img: "/images/award-bigfm.webp",
  },
  {
    title: "Times 40 Under 40",
    org: "The Times Group",
    year: "2021",
    blurb:
      "A recognition of the next generation of trailblazers across industries, presented by Bollywood actor Anupam Kher in Bangalore.",
    story: [
      "Dr. Swagatesh Bastia, Co-Founder of Alleviate Pain Management Clinic, has been honored in the prestigious Times 40 Under 40. This award, envisioned by Optimal Media Solutions of the Times Group, celebrates the next generation of trailblazers and achievers.",
      "The glamorous award ceremony took place on February 27, 2021, in Bangalore, with renowned Bollywood actor Anupam Kher presenting the awards.",
      "Optimal Media Solutions recognizes excellence, innovation, and best practices across various industries. This honor highlights Dr. Bastia’s extraordinary commitment, innovation, and compassionate service to the community.",
      "Congratulations to Dr. Bastia for this well-deserved recognition!",
    ],
    received: "Awarded to Dr. Swagatesh Bastia, Co-Founder of Alleviate Pain Clinic",
    img: "/images/award-times40.webp",
  },
  {
    title: "Service Excellence in Pain Management",
    org: "Times of India",
    blurb:
      "Recognition of Alleviate's dedication and consistent standard of care in pain management, awarded by the Times of India.",
    story: [
      "We are proud to announce that Alleviate Pain Management Centers has been recognized for Service Excellence in Pain Management by the Times of India. This prestigious award is a testament to the dedication and hard work of our exceptional team, whose unwavering support has been instrumental in our success.",
      "At Alleviate, we are deeply grateful to our patients for their trust and confidence in our care, which motivates us to continually strive for excellence.",
    ],
    youtube: "PlaJNbBR3WU",
  },
  {
    title: "Times Health Excellence Award",
    org: "Times of India",
    year: "2020-2021",
    blurb:
      "National recognition for service excellence in pain management and the team's commitment to improving patients' quality of life.",
    story: [
      "It brings me immense joy to share with you our recent accomplishment: Alleviate has been bestowed with the esteemed recognition for Service Excellence in Pain Management by none other than the renowned Times of India.",
      "This prestigious accolade serves as a testament to the unwavering dedication and relentless efforts of our exceptional team. Their commitment to excellence and unwavering passion for enhancing the quality of life for our patients has been recognized on a national platform. We owe this achievement to the collective hard work, expertise, and compassionate care that our team delivers day in and day out.",
    ],
    img: "/images/award-timeshealth.webp",
  },
]);
