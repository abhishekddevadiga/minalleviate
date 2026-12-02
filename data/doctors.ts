// Doctor roster. `img` is each doctor's own photo (public/images/doc-*.webp, or
// public/images/clinic/dr-*.webp for the four shot at Sadashivanagar in Oct 2026);
// undefined → neutral placeholder.
//
// slugs match the live WordPress URLs (/dr-swagatesh-bastia/ etc.) so the profile
// pages inherit existing search equity on cutover. `bio` narratives are the real
// bios from each doctor's live profile page (paragraphs separated by "\n\n").

export type Doctor = {
  slug: string;
  name: string;
  quals: string;
  img?: string;
  /** Role line shown under the name. */
  title: string;
  /** Focus areas — rendered as pills. */
  expertise: string[];
  /** Full bio narrative — paragraphs separated by "\n\n". */
  bio: string;
  /** Meta description for the profile page. */
  metaDesc: string;
  // ── Structured landing-page sections (brief §4). All optional — a section
  //    hides when its field is absent.
  /** Degrees, fellowships, training. */
  education?: string[];
  /** Roles, focus, years — career narrative as bullets. */
  experience?: string[];
  /** Awards, certifications, memberships. */
  awards?: string[];
  /** Headline case volumes — SELECT doctors only (e.g. { value: "7,000+", label: "knee procedures" }). */
  caseVolume?: { value: string; label: string }[];
  /** Doctor-specific patient quotes (distinct from the site-wide reviews strip). */
  testimonials?: { quote: string; name: string }[];
};

export const doctors: Doctor[] = [
  {
    slug: "dr-swagatesh-bastia",
    name: "Dr. Swagatesh Bastia",
    quals: "MBBS, MS (Ortho), Fellow in Pain Management, Trauma & Orthopaedics (UK)",
    img: "/images/clinic/dr-swagatesh-bastia.webp",
    title: "Orthopaedic & Interventional Pain Specialist",
    expertise: ["Knee & joint pain", "Sports injuries", "Regenerative medicine (PRP)", "Trauma & orthopaedics"],
    bio:
      "After completing his Masters in Orthopaedics in Chennai, Dr. Swagatesh Bastia trained in Endospine at AMRI Hospital, Bhubaneswar, under Dr. PC Dey, before moving to King's College Hospital, London, where he gained strong insight into regenerative medicine and rehabilitation for musculoskeletal disorders.\n\nIt was there that the idea of a comprehensive, multidisciplinary pain clinic came to him. After gathering further experience in pain management in London and Hyderabad, Dr. Swagatesh co-founded 'Alleviate' - alongside his passion for sports and the mandatory cricket-tournament weekends.",
    metaDesc:
      "Dr. Swagatesh Bastia - orthopaedic & interventional pain specialist and co-founder of Alleviate Pain Clinic, Bangalore. Non-surgical treatment for knee, joint and sports injuries.",
    education: [
      "MBBS",
      "MS - Orthopaedics (Chennai)",
      "Fellowship in Trauma & Orthopaedics (UK)",
      "Fellowship in Pain Management",
    ],
    awards: [
      "Times 40 Under 40 (2021) - presented by Anupam Kher",
      "Millennium Brilliance Award (2023)",
    ],
  },
  {
    slug: "dr-santoshi-kurada",
    name: "Dr. Santoshi Kurada",
    quals: "MBBS, MD, Fellow in Critical Care & Pain Medicine (UK)",
    img: "/images/doctors/dr-santoshi-kurada-2026-11-25.webp",
    title: "Interventional Pain Physician & Co-Founder",
    expertise: ["Chronic pain", "Back & spine pain", "Nerve blocks", "Cancer pain management"],
    bio:
      "Dr. Santoshi Kurada gained considerable exposure across the different realms of anaesthesia. After building experience in orthopaedics, neurosurgery and critical care, she shifted her focus to pain management while working at the prestigious Chelsea & Westminster College, UK.\n\nEncouraged by the success she achieved in relieving hundreds of people of their pain, she moved back to India to become a pioneer in the field of pain management, starting with a fellowship at Continental Hospital, Hyderabad. Today a co-founder of 'Alleviate', Dr. Santoshi is also an avid sports enthusiast - a former college basketball captain and a regular marathon runner.",
    metaDesc:
      "Dr. Santoshi Kurada - interventional pain physician and co-founder of Alleviate Pain Clinic, Bangalore. Non-surgical care for chronic pain, back pain and nerve pain.",
  },
  {
    slug: "dr-faraz-ahmed-syed",
    name: "Dr. Faraz Ahmed Syed",
    quals: "MBBS, MS (Orthopaedics), AO Spine Surgery Fellow (UK)",
    img: "/images/doctors/dr-faraz-ahmed-syed-2026-11.webp",
    title: "Spine & Orthopaedic Specialist",
    expertise: ["Back & spine pain", "Endoscopic spine procedures", "Sciatica", "Disc conditions"],
    bio:
      "Dr. Faraz began his journey by attaining his Masters in Orthopaedics in Chennai, then spent a few years honing his skills in trauma at CMC, Vellore and SRIHER, Chennai, where he developed a strong affinity for spine surgery.\n\nIn a quest to master the most advanced minimally invasive techniques in spine surgery, he underwent a rigorous AO Spine fellowship under Dr. Khai Lam at London Bridge Hospital, London. Seeing a gap in pain management and minimally invasive spine surgery in India, he returned to co-found 'Alleviate'. Besides work, Dr. Faraz is a keen proponent of health and fitness - a gym enthusiast and a drummer.",
    metaDesc:
      "Dr. Faraz Ahmed Syed - spine & orthopaedic specialist at Alleviate Pain Clinic, Bangalore. Minimally invasive treatment for back pain, sciatica and disc conditions.",
  },
  {
    slug: "dr-roshan-adappa",
    name: "Dr. Roshan Adappa",
    quals: "MBBS, MD (Anaesthesiology), FIASP, MMed-Pain Management (UK), EDPM (Belgium)",
    img: "/images/doctors/dr-roshan-adappa-2026-11-25.webp",
    title: "Consultant - Interventional Pain Medicine",
    expertise: ["Neuropathic pain", "Radiofrequency ablation", "Spinal injections", "Regenerative medicine"],
    bio:
      "Dr Roshan Adappa is a consultant pain physician at Alleviate. Post-MD in Anaesthesia, he completed a fellowship at Jaslok Hospital, Mumbai - a partnership between the IASP and the Indian Society for the Study of Pain - then moved to the UK to complete his Masters in Pain Management (MMed) from Edge Hill University and the Wrightington, Wigan and Leigh NHS Trust, where he won the prestigious Dr Andrew Foster medal for the best-performing MMed/MCh candidate across all programmes.\n\nHe also holds the European Diploma in Pain Medicine (EDPM) from the European Pain Federation, Belgium. He has rich experience managing cervical, shoulder, hip, knee, low-back and other chronic pain using non-surgical, minimally invasive techniques, and designs individualised pain-management programmes to help patients regain mobility and quality of life.",
    metaDesc:
      "Dr. Roshan Adappa - consultant in interventional pain medicine at Alleviate Pain Clinic, Bangalore. Advanced non-surgical treatment for chronic and neuropathic pain.",
    awards: ["Dr Andrew Foster Medal - Edge Hill University (UK)"],
  },
  {
    slug: "dr-shubha-v-hegde",
    name: "Dr. Shubha V Hegde",
    quals: "MBBS, MD, DNB (Anaesthesia), EDPM-1 (Europe), FIAPM, FIPM, CCEPC",
    img: "/images/clinic/dr-shubha-v-hegde.webp",
    title: "Interventional Pain Physician",
    expertise: ["Regenerative medicine", "Chronic pain", "USG & fluoroscopy-guided procedures", "Palliative care"],
    bio:
      "Dr. Shubha V Hegde is an expert in regenerative medicine and a compassionate guide through pain relief and wellness. She specialises in advanced interventional procedures for acute and chronic pain using ultrasound and fluoroscopy, focused on care that is both comforting and precise.\n\nWith a Masters in Anaesthesiology from M S Ramaiah Medical College, Bengaluru, her expertise is backed by accolades including the 'B B Mishra Young Anaesthesiologist' award at ISACON 2022 and Fellowship of the Indian Academy of Pain Medicine (FIAPM). She holds certification in Palliative Care (CCEPC) and has completed Part 1 of the European Diploma in Pain Medicine (EDPM). Beyond medicine, she is a former university-level volleyball player who enjoys sketching.",
    metaDesc:
      "Dr. Shubha V Hegde - interventional pain physician at Alleviate Pain Clinic, Bangalore. Regenerative medicine and USG/fluoroscopy-guided treatment for chronic pain.",
    awards: [
      "B B Mishra Young Anaesthesiologist award - ISACON 2022",
      "Fellowship of the Indian Academy of Pain Medicine (FIAPM)",
    ],
  },
  {
    slug: "dr-tejaswini",
    name: "Dr. Tejaswini",
    quals: "MBBS, MD, Fellowship in Interventional Pain Management (FIPM)",
    img: "/images/clinic/dr-tejaswini.webp",
    title: "Consultant Pain Physician",
    expertise: ["Knee & joint pain", "Trigger point therapy", "Nerve blocks", "Chronic pain"],
    bio:
      "Dr. Tejaswini is a dedicated Consultant Pain Physician with extensive expertise in anaesthesiology and a strong commitment to pain relief, focused on enhancing her patients' quality of life through comprehensive, individualised care.\n\nShe earned her MBBS at Karnataka Institute of Medical Sciences (KIMS), Hubli, and her MD in Anaesthesia at Bangalore Medical College and Research Institute (BMCRI). She then completed a fellowship in Interventional Pain Management (FIPM) at Alleviate Pain Clinic, honing advanced techniques for treating acute and chronic pain. In her free time she enjoys singing, painting and exploring new places.",
    metaDesc:
      "Dr. Tejaswini - consultant pain physician at Alleviate Pain Clinic, Bangalore. Non-surgical, individualised treatment for knee, joint and chronic pain.",
  },
  {
    slug: "dr-pravallika-reddy",
    name: "Dr. Pravallika Reddy",
    quals: "MBBS, MD (Anaesthesiology)",
    img: "/images/doctors/dr-pravallika-reddy-2026-11-25.webp",
    title: "Consultant Interventional Pain Physician",
    expertise: ["Interventional pain", "Regenerative medicine", "Musculoskeletal pain", "Nerve blocks"],
    bio:
      "Dr. Pravallika Reddy is a dedicated Consultant Interventional Pain Physician with a strong foundation in anaesthesiology and a passion for compassionate, evidence-based care, specialising in minimally invasive, patient-centred approaches to acute and chronic pain.\n\nShe earned her MBBS from Sri Devaraj Urs Academy of Higher Education and Research and her Masters in Anaesthesiology from Dr. B.R. Ambedkar Medical College and Hospital, Bangalore, where she developed a deep interest in pain management and went on to pursue advanced training in interventional pain medicine. She builds trust-based relationships through open communication and shared decision-making, and outside work enjoys travel, diverse cuisines and trekking.",
    metaDesc:
      "Dr. Pravallika Reddy - consultant interventional pain physician at Alleviate Pain Clinic, Bangalore. Minimally invasive, patient-centred treatment for acute and chronic pain.",
  },
  {
    slug: "dr-sitaara",
    name: "Dr. Sitara A Y",
    quals: "MBBS, MD (Anaesthesiology), FIAPM, FCEPC",
    img: "/images/clinic/dr-sitara.webp",
    title: "Consultant Pain Physician",
    expertise: ["Musculoskeletal & joint pain", "Neuropathic & spine pain", "Radiofrequency ablation", "Cancer pain management"],
    bio:
      "Dr. Sitara A Y is a Consultant Pain Physician at Alleviate Pain Clinic, Bengaluru. She completed her MBBS at Sri B M Patil Medical College, BLDE, Bijapur and her MD in Anaesthesiology at Vydehi Institute of Medical Sciences, Bengaluru, followed by a Fellowship of the Indian Academy of Pain Medicine (FIAPM) at JSS Hospital, Mysuru.\n\nShe has experience managing chronic musculoskeletal, joint, neuropathic, spine-related and cancer-related pain through a multimodal approach combining medication, rehabilitation and advanced interventional procedures - including fluoroscopy- and ultrasound-guided interventions, nerve blocks, radiofrequency ablation and regenerative therapies. A strong advocate of 'Movement is Medicine', she is passionate about fitness and creating awareness about pain management.",
    metaDesc:
      "Dr. Sitara A Y - consultant pain physician at Alleviate Pain Clinic, Bangalore. Non-surgical, image-guided treatment for musculoskeletal, joint, neuropathic and cancer pain.",
  },
  {
    slug: "dr-junaid-ahmed-jamadar",
    name: "Dr. Junaid Ahmed Jamadar",
    quals: "MBBS, MD, DNB, FRCR (UK), EDiR, Dip. ICRI · Fellowships in Fetal Medicine & Interventional Radiology",
    img: "/images/doc-junaid-ahmed-jamadar.webp",
    title: "Interventional Radiologist",
    expertise: ["Minimally invasive (pinhole) procedures", "Varicose vein treatment", "Thyroid nodule ablation", "Uterine fibroid embolization"],
    bio:
      "Dr Junaid Ahmed Jamadar is a distinguished Interventional Radiologist with a wide range of pinhole (minimally invasive) treatment options, and a distinct speciality in fetal medicine and fetal interventions - one of very few doctors in India with this combination.\n\nHe completed his MBBS at KIMS, Hubli and his MD in Radiodiagnosis at M S Ramaiah Medical College, Bengaluru, followed by DNB, FRCR and the European Diploma in Radiology. He trained in interventional radiology at Sakra World Hospital, Medanta Medicity and Artemis Hospital, and under Dr Jung Huan Beck for thyroid-nodule radiofrequency ablation in Seoul. An executive-committee member of the ISVIR Karnataka chapter, his expertise includes varicose-vein treatment (laser/RF/VenaSeal), thyroid-nodule ablation, uterine fibroid embolisation and fetal interventions.",
    metaDesc:
      "Dr. Junaid Ahmed Jamadar - interventional radiologist at Alleviate Pain Clinic, Bangalore. Pinhole procedures including varicose veins, thyroid ablation and fibroid embolization.",
  },
  {
    slug: "dr-pramodh",
    name: "Dr. Pramodh",
    quals: "MBBS, DFM, CCEBDM, MLSM",
    img: "/images/doc-pramodh.webp",
    title: "Lifestyle & Addiction Medicine",
    expertise: ["Lifestyle medicine", "Diabetes & hypertension reversal", "Obesity & sleep medicine", "Addiction / substance abuse"],
    bio:
      "Dr Pramodh completed his MBBS at Adichunchanagiri Institute of Medical Sciences and has over 20 years of experience in medicine. He pursued a course in diabetology under the Public Health Foundation of India, a Masters in Lifestyle Medicine through Apollo Medvarsity, and a foundation course in lifestyle medicine from the American College of Lifestyle Medicine. He is also a certified physician for substance-abuse disorder from the National Drug Dependence Treatment Centre, in collaboration with AIIMS Delhi.\n\nHis focus is counselling and educating people on lifestyle modification to prevent or reverse disease - especially diabetes and hypertension - with special interest in obesity, sleep medicine, physical fitness, and alcohol and substance abuse.",
    metaDesc:
      "Dr. Pramodh - lifestyle & addiction medicine physician at Alleviate Pain Clinic, Bangalore. Preventing and reversing diabetes, hypertension, obesity and addiction.",
  },
];

/** Look up a doctor by slug. */
export function doctorBySlug(slug: string): Doctor | undefined {
  return doctors.find((d) => d.slug === slug);
}

// Condition pages show the first 7 doctors (the core pain/ortho specialists).
export const conditionDoctors: Doctor[] = doctors.slice(0, 7);

/**
 * Match a free-text author name (e.g. a blog post's `author.name`) to a doctor.
 *
 * Blog authors were migrated as plain strings, so the spelling drifts from the
 * roster — punctuation in "Dr." and casing vary. Comparing on letters alone
 * keeps those in sync; non-doctor bylines ("Alleviate Pain Clinic") simply
 * return undefined and stay unlinked.
 */
const nameKey = (name: string) =>
  name.replace(/^dr\.?\s*/i, "").toLowerCase().replace(/[^a-z]/g, "");

export function doctorByName(name?: string): Doctor | undefined {
  if (!name) return undefined;
  const key = nameKey(name);
  return key ? doctors.find((d) => nameKey(d.name) === key) : undefined;
}
