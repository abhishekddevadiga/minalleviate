// The home page's copy and pictures as they were before Sanity: what the
// site falls back on when Sanity is not connected, and what the one-time
// import copied into the "Home page" document (studio/scripts/build-import.mjs).
//
// Edit the home page in Sanity once it is connected. data/home.ts lays the
// Sanity version over this one.
//
// Headlines: `*word*` takes the section's accent style, `**word**` is bold, and
// a new line is a line break (lib/cms.ts).
//
// Icons are raw inner-SVG path strings (Feather-style), rendered through
// <PathIcon>. They stay in code: editors change the words and the pictures.

export const localHome = {
  hero: {
    badge: "PRECISION INTERVENTIONAL ORTHOPAEDICS",
    title: "Where Pain Ends\nand *Healing* Begins.",
    intro:
      "Experience world-class care in interventional pain management. We relieve chronic pain and restore mobility - **surgery-free.**",
    ratingScore: "4.8/5",
    ratingText: "rated by 1000+ patients",
    primaryCta: "Book Your Consultation",
    secondaryCta: "Explore Conditions We Treat",
    stats: [
      { num: "1,00,000+", label: "Patients Treated Successfully" },
      { num: "5", label: "Clinics in Bangalore" },
      { num: "100%", label: "Non-Surgical Focus" },
    ],
    trustLine: "Trusted By\n1,00,000+ Happy Patients",
    // Cut from the "100,000+ patients" collage (scripts/patient-avatars.mjs).
    // Their places around the trust line are fixed in components/home/Hero.tsx.
    patientPhotos: [
      "/images/patient-1.webp",
      "/images/patient-2.webp",
      "/images/patient-3.webp",
      "/images/patient-4.webp",
      "/images/patient-5.webp",
      "/images/patient-6.webp",
      "/images/patient-7.webp",
      "/images/patient-8.webp",
    ],
  },
  featuredIn: {
    label: "As Featured In",
    award: "Millennium Brilliance Awards",
  },
  conditions: {
    eyebrow: "Conditions We Treat",
    title: "Where Does It Hurt?",
    intro: "Select your area of pain to see how we can help you find relief - without surgery.",
    // `dot` marks the affected body region on the silhouette icon; `ring` adds
    // the dashed "whole body" ring used for Chronic Pain. Matched by link in
    // data/home.ts, so editors can rename and reorder the cards.
    cards: [
      { name: "Back Pain", href: "/back-and-spine-pain/", dot: { x: 12, y: 10 } },
      { name: "Neck Pain", href: "/neck-pain/", dot: { x: 12, y: 6 } },
      { name: "Shoulder Pain", href: "/shoulder-pain/", dot: { x: 14.2, y: 8.6 } },
      { name: "Knee Pain", href: "/knee-pain/", dot: { x: 13.8, y: 16.4 } },
      { name: "Elbow Pain", href: "/elbow-pain/", dot: { x: 16.4, y: 10.6 } },
      { name: "Hand & Wrist", href: "/hand-and-wrist-pain/", dot: { x: 7.6, y: 10.6 } },
      { name: "Hip Pain", href: "/hip-pain/", dot: { x: 12, y: 12.8 } },
      { name: "Foot & Ankle", href: "/foot-and-ankle-pain/", dot: { x: 15.5, y: 20 } },
      // Temple rather than dead-centre: on the head the marker would sit exactly
      // over the face circle and hide it, so the figure read as red-headed instead
      // of as a person with a headache.
      { name: "Headaches", href: "/headaches/", dot: { x: 13.5, y: 2.9 } },
      { name: "Chronic Pain", href: "/chronic-pain/", dot: { x: 12, y: 9.5 }, ring: true },
    ],
  },
  cureBand: {
    eyebrow: "At Alleviate",
    title: "We Believe in Cure - *Without Surgery*",
    cta: "See How We Treat Pain →",
  },
  treatments: {
    eyebrow: "Regenerative Treatments",
    title: "Discover the Future of Healing",
    intro:
      "Harness your body's own repair mechanisms to relieve pain, promote healing, and deliver lasting relief.",
    cards: [
      {
        title: "Platelet-Rich Plasma",
        body: "A concentration of your own platelets that accelerates natural tissue repair and reduces inflammation.",
        icon: '<path d="M12 2s5 5.5 5 10a5 5 0 0 1-10 0c0-4.5 5-10 5-10z"/>',
        img: "/images/clinic/prp-centrifuge.webp",
      },
      {
        title: "Prolotherapy",
        body: "Regenerative injections that stimulate the body to strengthen and repair weak ligaments and tendons.",
        icon: '<path d="M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z"/><path d="M8 12h8M12 8v8"/>',
        img: "/images/treat-prolotherapy-new.webp",
      },
      {
        title: "Adipose-derived Cell Therapy",
        body: "Advanced cellular therapy that supports regeneration of damaged joints, cartilage, and soft tissue.",
        icon: '<circle cx="12" cy="12" r="3"/><circle cx="5" cy="6" r="2"/><circle cx="19" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><circle cx="19" cy="18" r="2"/><path d="M7 7l3 3M17 7l-3 3M7 17l3-3M17 17l-3-3"/>',
        img: "/images/treat-adipose.png",
      },
      {
        title: "Nerve Blocks",
        body: "Targeted anaesthetic injected near a specific nerve to interrupt pain signals - immediate relief, and it pinpoints the source.",
        icon: '<path d="M4 12h4l2-5 3 10 2-5h5"/>',
        img: "/images/clinic/ultrasound-guided-procedure.webp",
      },
      {
        title: "Radiofrequency Ablation",
        body: "Heat from radio waves switches off the nerves carrying your pain signal, giving lasting relief from chronic pain.",
        icon: '<circle cx="12" cy="12" r="2.5"/><path d="M8.5 8.5a5 5 0 0 0 0 7M15.5 8.5a5 5 0 0 1 0 7M5.5 5.5a9 9 0 0 0 0 13M18.5 5.5a9 9 0 0 1 0 13"/>',
        img: "/images/clinic/c-arm-guided-procedure.webp",
      },
      {
        title: "Physiotherapy",
        body: "Customised exercise and manual therapy that restores movement, rebuilds strength, and helps prevent the pain returning.",
        icon: '<path d="M6.5 6.5h11M4 10h16M6.5 13.5h11"/><circle cx="12" cy="19" r="2"/>',
        img: "/images/treat-physiotherapy.png",
      },
    ],
  },
  how: {
    eyebrow: "Simple & Reassuring",
    title: "Your Journey to Pain-Free Living",
    intro: "Four clear steps - no confusion, no surprises, no surgery.",
    steps: [
      {
        title: "Book a Consultation",
        body: "Reach out and we'll schedule you at your nearest Bangalore clinic - often same week.",
        icon: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18M8 15h.01M12 15h.01M16 15h.01"/>',
      },
      {
        title: "Accurate Diagnosis",
        body: "A thorough clinical exam plus ultrasound/imaging to pinpoint the true root cause of your pain.",
        icon: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
      },
      {
        title: "Personalised Treatment",
        body: "A non-surgical plan built around you - PRP, prolotherapy, radiofrequency, physiotherapy and more.",
        icon: '<path d="M12 2a3 3 0 0 1 3 3v1h2a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h2V5a3 3 0 0 1 3-3z"/><path d="M9 13l2 2 4-4"/>',
      },
      {
        title: "Recovery & Follow-up",
        body: "Guided rehabilitation and regular check-ins so your relief is real - and it lasts.",
        icon: '<path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 1 0-7.8 7.8L12 21.2l8.8-8.8a5.5 5.5 0 0 0 0-7.8z"/>',
      },
    ],
  },
  trust: {
    eyebrow: "Why Choose Us",
    title: "Why Patients *Trust Us*",
    intro: "Expert specialists, modern techniques, and care built entirely around avoiding surgery.",
    cards: [
      { img: "/images/clinic/knee-injection.webp", title: "Minimally Invasive", desc: "Precise, image-guided procedures - no open surgery." },
      { img: "/images/trust-3-card.webp", title: "Faster Recovery", desc: "Same-day procedures with long-term relief." },
      { img: "/images/clinic/consultation.webp", title: "Personalized Plans", desc: "Root-cause diagnosis for treatment made for you." },
    ],
  },
  about: {
    img: "/images/clinic/sadashivanagar-team.webp",
    imgAlt: "Doctors and staff of Alleviate Pain Clinic at the Sadashivanagar reception",
    eyebrow: "Alleviate Pain Clinic",
    title: "The Non-Surgical *Pain Experts*",
    body:
      "Our aim is to treat pain without surgery and help people suffering from chronic pain regain mobility and enjoy life to the fullest. Our experts use modern techniques that relieve pain without surgery - and create awareness about 'Pain Management' as a concept in the country.",
    bullets: [
      "Evidence-based, minimally invasive care",
      "Personalised treatment plans for every patient",
      "A multidisciplinary team of specialists",
    ],
  },
  team: {
    title: "Meet the *Exceptional Team*",
    intro: "A highly experienced team of pain specialists with years of specialised, non-surgical expertise.",
    cta: "Meet the Team",
  },
  testimonials: {
    title: "Patients, in their own words.",
    intro: "Five-star Google reviews, shown whole and as written, and patients on video.",
  },
  locations: {
    eyebrow: "Always Nearby",
    title: "5 Clinics Across Bangalore",
    intro: "Expert pain care close to home - choose the branch most convenient for you.",
  },
  contact: {
    title: "Ready to Live Pain-Free?",
    intro: "Book a consultation at any of our five Bangalore clinics. Our specialists are ready to help.",
  },
};
