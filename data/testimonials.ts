// Patient testimonials for /testimonials, and the five quotes the About Us page
// carries. Transcribed from the live site's four-tab testimonial widget
// (.migration-cache/rest/testimonials.html) — 24 cards across the tabs, 22 unique
// people: two of them (sumathi shankar, Prabhaiah Chikkamath) are filed under two
// conditions, which is why a quote carries `tags` rather than one category.
//
// The old "All" tab showed only its own six cards; here it means every quote, so
// the filter reads the way the label promises. Quotes filed nowhere else keep the
// "general" tag so they still have a home when a condition filter is on.
//
// Verbatim Google reviews — do not tidy the spelling. These are real patients.

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/testimonials.json";
import type { VideoTestimonial } from "@/data/conditionPages";

export type Testimonial = {
  name: string;
  text: string;
  /** Condition filters this quote appears under. "general" = no condition tab. */
  tags: string[];
};

/** Filter pills, in the order the live site shows them. */
export const testimonialFilters = [
  { id: "all", label: "All" },
  { id: "back", label: "Back pain" },
  { id: "knee", label: "Knee pain" },
  { id: "neck", label: "Neck pain" },
] as const;

export const patientTestimonials: Testimonial[] = fromCms(cms, "patientTestimonials", [
  {
    name: "Kodumudi Padmanabhan",
    text:
      "The treatment was very good and the doctor Faraz Ahmed was very kind to the patient and explained clearly the procedure of knee bilateral ha & treatment And we were advised to do physiotherapy. We are very much satisfied. We would recommend this alleviate pain clinic. Thank you",
    tags: ["general"],
  },
  {
    name: "ym sandhya",
    text:
      "Got treatment of Treatment and HA for right knee arthritis a month ago and finding good relief from pain. Was treated by Dr Swagtesh Bastia who explained very well about the injections and the treatment was painless. The front desk staff were very kind and very helpful and physiotherapy was also done expertly, overall good experience",
    tags: ["general"],
  },
  {
    name: "Lokesh K",
    text:
      "Alleviate Pain Management clinic has been a godsend for my mom’s knee pain. She has been treated by Dr. Wiquar Ahmed. The attentive staff provided personalised care, and after her treatment, she’s feeling remarkably better. Thank you for giving my mom the relief she deserves!",
    tags: ["general"],
  },
  {
    name: "Tanya Raj",
    text:
      "The clinic is super clean with a great OT and most importantly all the staff here are very helpful and considerate. My gratitude to Dr Roshan, the nurses, and support staff – they were always available to assist with any issues post procedure and they even made an extra effort to make a home visit for a follow up check-up. This team here is the perfect example of healing and care with a human touch. Thank you!!!!!",
    tags: ["general"],
  },
  {
    name: "Muniraju",
    text:
      "My wife had knee pain I have visited alleviate pain and consulted doc santhoshi now she is able to walk pain free and can do her daily activity than before.the physiotherapist here Dr akhila also helped her with few exercises and the staff here Abdul explained all the procedures well . Thank you PPL can visit here for pain relief",
    tags: ["general"],
  },
  {
    name: "sumathi shankar",
    text:
      "I had severe knee pain consultanted doctor Swagatesh he suggested Prp Injection ,after taking first Injection my pain has reduced 70 percent . I took two weeks of physiotherapy and. Harini helped me with good strengthing exercise and she took care of me,. Highly recommend their physiotherapy.",
    tags: ["general", "knee"],
  },
  {
    name: "SUM Tours & Travels",
    text:
      "I had back pain team regularly checked in on my progress, making adjustments to my treatment plan as needed. It’s clear that they genuinely care about their patients’ long-term health and comfort. Thanks to Alleviate Pain Clinic",
    tags: ["back"],
  },
  {
    name: "Alvia",
    text:
      "I experienced severe back pain before seeking help at the Alleviate Pain Relief Centre. Grateful to Dr. Faraz Ahmed and the team for performing 3 sessions prolotherapy coupled with physiotherapy in a span of 12 weeks ! I feel completely fine, and my back is in great shape!",
    tags: ["back"],
  },
  {
    name: "Prabhaiah Chikkamath",
    text:
      "I had come to Alleviate Clinic Indiranagar a month ago for treatment for my neck and low back pain. They have delivered very good results within the time they promised. I have improved more than 80%. The Doctors and the Physiotherapist helped me in every step. Overall I’m satisfied with the treatment provided and would definitely recommend Alleviate .",
    tags: ["back", "neck"],
  },
  {
    name: "Raman Krishnan",
    text:
      "I came to know about this clinic on Google ..my wife had sever pain on knees and back ..I had an appointment with dr wiqour he gave her epidural injection ..and now the pain has reduced 80% and she is feeling much better . Physiotherapy dr anjali and dr priyanka taught us exercises which was very helpful for her and with this I really appreciate the whole staff for the help. Thanku alleviate team .",
    tags: ["back"],
  },
  {
    name: "Suresh S",
    text:
      "Dr. Wiquar Ahmed stands out as an exceptional pain management specialist in Bangalore. His expertise has significantly alleviated my back pain. Despite seeking assistance from various hospitals prior, none could pinpoint the root cause. However, Dr. Wiquar not only identified the issue but also provided effective treatment that markedly reduced my discomfort.",
    tags: ["back"],
  },
  {
    name: "Sindhu S",
    text:
      "I’ve had my pain management treatment for low back sciatic pain from Alleviate Jayanagar, I’m recovering well and coming out of pain. Thanks to Dr. Wiquar Ahmed for taking necessary steps and making us understand the underlying issues and also for being helpful and supportive. I also thank Dr. Rijo for helping in physiotherapy. Thanks to Swarna for being very reachable and co-operative throughout.",
    tags: ["back"],
  },
  {
    name: "SUSHMA NAIK",
    text:
      "My OA knee is grade 4, and I was searching for an option because I am highly sceptical of surgery. That was when I learned about Alleviate Clinic. I am amazed by the doctor’s expertise and the thoroughness with which she explained the PRP injection to me. I no longer feel as much discomfort, my pain is almost 60% less. With gratitude to all the staff of Alleviate. For those seeking pain relief, this is a must visit.",
    tags: ["knee"],
  },
  {
    name: "Chandu Rajanna",
    text:
      "My mother 84 years, was suffering from knee pain and did not want surgery. Met Dr. Swgatesh and mother was convinced with the treatment he explained. It turned out be the right decision, her pain has reduced by over 70%, she is able to go on her walks, exercise, and, with Ms. Pooja’s dietary inputs she has now lost about 5 kgs. Roja at the clinic was always there to help. Rejo with physio therapy did a great job. I think the whole team is wonderful",
    tags: ["knee"],
  },
  {
    name: "Avinash Avin",
    text:
      "One of the best Pain management clinics in Bangalore. We reached out to them for severe knee pain which had burning sensation too. The way they treat patients and explaining things in very detail of the causes of the issue and suggesting treatments accordingly is the one which I loved very much. We were suggested for knee PRP and we are done with 2 sessions of it and pains in knee and leg are much better now Thank you Dr.Roshan Adappa 🙏 Thank you team Alleviate🙏",
    tags: ["knee"],
  },
  {
    name: "sudev suchan",
    text:
      "My mom was suffering from knee pain from past three years, I had taken treatment all over, but in vain, the doctor recomended surgery, I got to know PRP treatment though a post and consulted Alleviate, They offered the treatment,it was three sitting , we could feel the recovery in the first sitting..after three sitting she completely recoved. Thank you team..",
    tags: ["knee"],
  },
  {
    name: "Alhan",
    text:
      "I was suffering with knee pain for quite a lot of time and then a friend of mine had referred me to Dr. Faraz Ahmed from alleviate.. I visited him regarding this issue.. him and his team very patiently explained the procedure.. I was diagnosed with chondromalacia patella.. I was treated with 3 sessions of prp and within a span of 3 months I saw very visible results and now I’m completely free of pain.. highly recommend this clinic.",
    tags: ["knee"],
  },
  {
    name: "Siddappa Siddu",
    text:
      "My father siddappa 63y he was suffering back and neck pain sine 3month he ame to alleviate jayanagar consulted Dr.Wiquar he is very good doctor explained his problems and gave injection treatment after treatment felt better then took physiotherapy from Dr.Chaithra her treatment also good and she adviced him good exercises and dos n don’t thank you Doctors And all staffs was very and Good response and care Thank you team happy with the treatment 🙏 😊",
    tags: ["neck"],
  },
  {
    name: "Srinivas M",
    text:
      "Appointment was scheduled with Dr.Santhoshi , she diagnosed the issue and explained what was the reason, asked me to start physio as a first step for a week. Within a week only I felt my neck pain reduced significantly. Thanks to Physiotherapist Dr. Sumaya , she was very patient and friendly she explained every method of physio and excercise why it was done. Thanks to alleviate dasarahalli team!",
    tags: ["neck"],
  },
  {
    name: "Naveena Ramu",
    text:
      "I had been to Alleviate for my neck and shoulder pain. I was suggested to try physiotherapy treatment and I took 7 days of physiotherapy by Dr. Hemashree physiotherapist who treated my pain and taught me some exercises to do at home as well. My pain has come down almost completely at the end of 7 days. Thank you Alleviate and team. I suggest anyone with pain to come here for treatment.",
    tags: ["neck"],
  },
  {
    name: "Rangashamaiah S R",
    text:
      "I visited alleviate pain hospital for my neck pain there I met Dr. Swagatesh bastia sir who diagnosed me with cervical radiculpathy, sir explained me and suggested me injection treatment with Dr. swagatesh sir and underwent and physiotherapy session with Dr. Aishwarya which helped me with my condition, I’m really happy with the treatment that was provided, would suggest this hospital for treatment without surgery",
    tags: ["neck"],
  },
  {
    name: "Amrita Shetty",
    text:
      "I heard a lot of positive feedback about Dr Roshan so finally decided to address my chronic shoulder and neck pain. I’m so glad I did. I haven’t come across a doctor who explains as well as he did. I finally understood my pain and how to deal with it. Additionally their team is very polite and welcoming. The physiotherapist, Dr. Sindhu Soma helped release almost all my triggers.",
    tags: ["neck"],
  },
]);

/**
 * The six clips in the live page's "Video Spotlight" block. Shaped as
 * VideoTestimonial so ConditionVideos can render them unchanged; the old page
 * rendered bare embeds with no captions, so the titles are the videos' own.
 */
export const testimonialVideos: VideoTestimonial[] = fromCms(cms, "testimonialVideos", [
  { id: "HHCs1SEWvik", title: "Conquering Chondromalacia Patella with PRP" },
  { id: "gjHvQELCMls", title: "Relief from Knee Osteoarthritis: Non-Surgical Treatment Success Story" },
  { id: "33AcOGQ_MV0", title: "Patient Testimonial: Winning Over Knee Pain without Surgery" },
  { id: "GQgXeHQsiZY", title: "Non-Surgical Knee Pain Relief with Injections of PRP & HA" },
  { id: "SJKQ5NgSc_o", title: "Frozen Shoulder Patient Testimonial - Triple Procedure" },
  { id: "UzYMQlQVN60", title: "Snapping Hip Syndrome - Left Hip Prolotherapy" },
]);

/** The five quotes the About Us page shows — the head of the "All" tab. */
export const aboutTestimonials = patientTestimonials.slice(0, 5);
