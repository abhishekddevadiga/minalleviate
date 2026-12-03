// The clinic's own patient reviews, as published on the old site's testimonial
// slider (elementskit-single-testimonial-slider) — Google reviews, carried over
// verbatim, names and all.
//
// What was here before was three invented quotes under invented names: "Ramesh
// K.", "Anjali M.", "Suresh P.", none of which appears anywhere on the client's
// site. Written outcomes attributed to patients who do not exist, on a medical
// site, under a heading that says "Hear from patients". These are the real ones.
//
// Left exactly as written, including the loose grammar and spelling — a review
// tidied up is no longer the patient's. Shown on the home page
// (components/home/Reviews.tsx).

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/reviews.json";
export type Review = {
  name: string;
  text: string;
  /** The stars the reviewer gave, 1 to 5. The card draws five when absent. */
  rating?: number;
  /**
   * Set on a review that names no condition and only tops a short rail up.
   * A rail that is mostly these does not claim to be one condition's stories.
   */
  fill?: boolean;
};

export const reviews: Review[] = fromCms(cms, "reviews", [
  {
    name: "Lokesh K",
    text:
      "Alleviate Pain Management clinic has been a godsend for my mom's knee pain. She has been treated by Dr. Wiquar Ahmed. The attentive staff provided personalised care, and after her treatment, she's feeling remarkably better. Thank you for giving my mom the relief she deserves!",
  },
  {
    name: "Sheela Singh",
    text:
      "I visited Alleviate for my neck pain. Nobonita and Harini helped me for my Physiotherapy. They took outstanding care during my sessions. Their expertise, dedication and genuine compassion truly made a difference.",
  },
  {
    name: "R Madhu",
    text:
      "The hospital staff were friendly and the doctor wiquar is so good and my mother in law Kokila felt happy with her knee plasma therapy and more over doctor is available at any time to clear out doubts and our fears. I personally recommend it and physiotherapist Rizo is too Good",
  },
  {
    name: "hussain",
    text:
      "Physiotherapy treatment given by Dr. Suma was good. Also the procedure done by Janab Dr.Javed is useful for my Frozen shoulder pain.Thank you all.",
  },
  {
    name: "Tanya Raj",
    text:
      "The clinic is super clean with a great OT and most importantly all the staff here are very helpful and considerate. My gratitude to Dr Roshan, the nurses, and support staff - they were always available to assist with any issues post procedure and they even made an extra effort to make a home visit for a follow up check-up. This team here is the perfect example of healing and care with a human touch. Thank you!!!!!",
  },
  {
    name: "venkateswara babu",
    text:
      "Environment is neat. Listening patient words with paitiance. Went through platelet rich plasma therapy showing good result to my wife.",
  },
]);
