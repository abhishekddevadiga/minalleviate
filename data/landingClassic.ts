// GENERATED from the live WordPress landing pages — see docs/lp-classic.md.
// Content only; the section components live in components/landing-classic/.

import { fromCms } from "@/lib/cms";
// Written by scripts/sanity-pull.mjs at build time; `{}` when Sanity is not connected.
import cms from "@/data/cms/content/landingClassic.json";
export type ClassicIconItem = { icon: string; text: string };
export type ClassicHeading = { pill: string; h2: string };
export type ClassicCta = { label: string; href: string } | null;

export type ClassicLandingPage = {
  slug: string;
  hero: {
    bgDesktop: string;
    bgMobile: string;
    /** Cyan first line. */
    h1Lead: string;
    /** White remainder of the headline. */
    h1Rest: string;
    sub: string;
    buttons: { label: string; href: string }[];
    scroll: string;
  };
  lead: ClassicHeading & { para: string };
  keyFeatures: ClassicHeading & { items: ClassicIconItem[] };
  testimonials: ClassicHeading & { items: { poster: string; video: string; caption: string }[] };
  approach: ClassicHeading & { items: ClassicIconItem[] };
  process: ClassicHeading & { steps: { icon: string; num: string; title: string }[] };
  conditions: ClassicHeading & { items: { img: string; name: string; body: string }[] };
  treatments: ClassicHeading & { items: { icon: string; name: string; img: string }[] };
  doctors: ClassicHeading & { items: { img: string; name: string; creds: string }[]; cta: ClassicCta };
  awards: ClassicHeading & { items: { img: string; title: string }[] };
  faqs: ClassicHeading & {
    items: { q: string; a: string; /** Behind the "View More" button until it is clicked. */ hidden: boolean }[];
    /** Label of that button, or null when nothing is hidden (knee-pain). */
    moreLabel: string | null;
  };
  contact: ClassicHeading & { img: string };
  /** Footer blurb lines. Per page — see the note in build-classic-data.mjs. */
  footerBlurb: string[];
};

export const classicLandingPages: Record<string, ClassicLandingPage> = fromCms(cms, "classicLandingPages", {
  "back-pain": {
    "slug": "back-pain",
    "hero": {
      "bgDesktop": "/wp-content/uploads/2025/07/back-pain-desktop-banner.jpg",
      "bgMobile": "/wp-content/uploads/2025/07/back-pain-mobile-banner.jpg",
      "h1Lead": "Non-Surgical Back Pain",
      "h1Rest": "Relief by Specialists in Bangalore",
      "sub": "Personalised treatments to relieve chronic back pain, restore spine function, and improve mobility, without the need for surgery",
      "buttons": [
        {
          "label": "Book Free Consultation",
          "href": "#form_section"
        },
        {
          "label": "Speak to a Specialist",
          "href": "#form_section"
        }
      ],
      "scroll": "Scroll"
    },
    "lead": {
      "pill": "Where Pain Ends and Healing Begins",
      "h2": "Best Non Surgical Therapies in Bangalore for Back Pain & Related Conditions",
      "para": "We specialise in root cause pain relief treatments that helps you avoid the need for surgery."
    },
    "keyFeatures": {
      "pill": "Clinic Highlights",
      "h2": "Why Our Patients Trust Us",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/hospital-icon-1.svg",
          "text": "Minimally Invasive Procedures"
        },
        {
          "icon": "/wp-content/uploads/2025/07/surgery-icon-1.svg",
          "text": "Faster Recovery, Long-Term Relief"
        },
        {
          "icon": "/wp-content/uploads/2025/07/talent-management-icon-1.svg",
          "text": "Personalized Treatment Plans"
        },
        {
          "icon": "/wp-content/uploads/2025/07/money-icon-1.svg",
          "text": "Over 10,000 Patients Treated Successfully"
        }
      ]
    },
    "testimonials": {
      "pill": "Success Stories",
      "h2": "Hear real stories from patients who found lasting relief and regained mobility through our non-surgical pain treatments.",
      "items": [
        {
          "poster": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-162403-e1777720321520.png",
          "video": "/wp-content/uploads/2026/05/AQMWo3_yxzLvarcpLyvF6c039O28zI2GnGZbJOHoWKZw2xo7wu-eGSWKMvUeAEEApDrbqa-y2iGGvMRvxfUFb6d-fekFudfmzHI-bBk.mp4",
          "caption": "I could walk pain-free after just 2 sessions"
        },
        {
          "poster": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-161654-e1777720195336.png",
          "video": "/wp-content/uploads/2026/05/From-severe-back-pain-to-playing-volleyball-again-without-surgery-🏐💪Nagaraj-who-works-in-a.mp4",
          "caption": "I could walk pain-free after just 2 sessions"
        },
        {
          "poster": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-161848-e1777720274169.png",
          "video": "/wp-content/uploads/2026/05/AQMAU0AhRXNFcEktCFppPHS-Muxghuu24cO5YxYLEVTbNc7E65Oz0vX-5kiVv6XJhz0P1nU-FJADwiRE2CzrpYmEhJ640rxzwDkEoGA.mp4",
          "caption": "No surgery, no downtime—just results."
        }
      ]
    },
    "approach": {
      "pill": "Our Approach",
      "h2": "Alleviate offers expert, non-surgical back pain treatments focused on lasting relief, better spinal health, and restored mobility without surgery.",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/no-surgery-1.svg",
          "text": "No Surgery Required"
        },
        {
          "icon": "/wp-content/uploads/2025/07/Frame-2121453482.webp",
          "text": "45-Minute Day Procedures"
        },
        {
          "icon": "/wp-content/uploads/2025/07/loupe-2.webp",
          "text": "Root-Cause Diagnosis"
        },
        {
          "icon": "/wp-content/uploads/2025/07/healthcare-1-2.webp",
          "text": "Zero Hospitalization"
        },
        {
          "icon": "/wp-content/uploads/2025/07/occupational-therapy-2-1.webp",
          "text": "Proven, Research-Backed Therapies"
        }
      ]
    },
    "process": {
      "pill": "How It Works",
      "h2": "Our Treatment Process",
      "steps": [
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "num": "1",
          "title": "Clinical History"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "num": "2",
          "title": "Physical Examination"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "num": "3",
          "title": "Neurological Assessment"
        },
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-1.svg",
          "num": "4",
          "title": "Special Tests"
        },
        {
          "icon": "/wp-content/uploads/2025/07/performance-icons-1.svg",
          "num": "5",
          "title": "Imaging Studies"
        }
      ]
    },
    "conditions": {
      "pill": "Conditions We Treat",
      "h2": "Non-Surgical Care Options for 100+ Conditions",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/image-1177-1.webp",
          "name": "Herniated or bulging discs",
          "body": "Persistent lower back pain can stem from muscle strain, disc issues, or nerve compression. We offer non-surgical therapies tailored for long-lasting relief and improved mobility."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027767.jpg",
          "name": "Facet joint arthritis",
          "body": "Tailbone pain often results from injury, prolonged sitting, or childbirth. Our image-guided therapies target inflammation and provide effective relief without invasive procedures."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027768.jpg",
          "name": "Myofascial pain syndrome",
          "body": "Spondylolisthesis occurs when a vertebra slips forward, causing back and leg pain. We treat it using stabilising physiotherapy and advanced, non-surgical pain management techniques."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027770.jpg",
          "name": "Spinal Stenosis",
          "body": "Spinal stenosis causes nerve compression and back or leg pain. We use epidural injections, nerve blocks, and rehabilitation to relieve symptoms without surgery."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027771.jpg",
          "name": "Sciatica or nerve compression",
          "body": "Scoliosis is an abnormal spinal curvature that may cause pain or posture issues. We offer physiotherapy and pain management plans to enhance function and alignment."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027772.jpg",
          "name": "Herniated Discs",
          "body": "A herniated disc presses on spinal nerves, causing back or leg pain. Our non-surgical solutions include targeted injections and rehabilitation for lasting relief."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027773.jpg",
          "name": "Sacroiliac joint Dysfunction",
          "body": "This age-related condition causes disc wear and chronic pain. We use regenerative therapies, guided injections, and physiotherapy to slow degeneration and restore comfort."
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_2.webp",
          "name": "Myofascial Pain Syndrome",
          "body": "This chronic pain disorder causes muscle knots and trigger points. We offer dry needling, myofascial release, and customised rehab to reduce pain and muscle tension."
        },
        {
          "img": "/wp-content/uploads/2026/04/Degenerative-Disc-Disease-1.png",
          "name": "Coccydynia/ Tail bone pain",
          "body": "This chronic pain disorder causes muscle knots and trigger points. We offer dry needling, myofascial release, and customised rehab to reduce pain and muscle tension."
        },
        {
          "img": "/wp-content/uploads/2026/05/Stages-of-disk-degeneration-2.png",
          "name": "Piriformis syndrome",
          "body": "This chronic pain disorder causes muscle knots and trigger points. We offer dry needling, myofascial release, and customised rehab to reduce pain and muscle tension."
        },
        {
          "img": "/wp-content/uploads/2025/08/1000027774.jpg",
          "name": "Postural and degenerative spine issues",
          "body": "Facet joint degeneration leads to stiffness and back pain. Our treatments include image-guided facet joint blocks and supportive therapy to restore flexibility and function."
        }
      ]
    },
    "treatments": {
      "pill": "Treatments Offered",
      "h2": "Experts in Non-Surgical & Minimally Invasive Treatments",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "name": "PRP Therapy",
          "img": "/wp-content/uploads/2025/07/11.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "name": "Trigger Point Injections",
          "img": "/wp-content/uploads/2025/07/10.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "name": "Radiofrequency Ablation",
          "img": "/wp-content/uploads/2025/07/9.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/performance-icons-1.svg",
          "name": "Prolotherapy",
          "img": "/wp-content/uploads/2025/07/8.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "name": "Advanced Physiotherapy",
          "img": "/wp-content/uploads/2025/07/7.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "name": "Pain Blocks & Nerve Root Injections",
          "img": "/wp-content/uploads/2025/07/6.webp"
        }
      ]
    },
    "doctors": {
      "pill": "Our Team",
      "h2": "Our team of expert doctors at Alleviate brings years of specialised experience in pain management and non-surgical treatments. They are dedicated to delivering personalised care for lasting relief and recovery.",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/Our-team2-1.webp",
          "name": "Dr. Swagatesh Bastia",
          "creds": "MBBS, M S (Ortho), Fellow in Trauma and Orthopaedics (UK), Fellow in Pain Management."
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team3-1.webp",
          "name": "Dr. Faraz Ahmed Syed",
          "creds": "MBBS, MS (Orthopaedics), AO Spine Surgery Fellow (UK)"
        },
        {
          "img": "/wp-content/uploads/2025/07/SDr1-1-1-2026-11.webp",
          "name": "Dr. Santoshi Kurada",
          "creds": "MBBS, MD, Fellow in Critical Care and Pain Medicine (UK)"
        },
        {
          "img": "/wp-content/uploads/2025/07/dr55-1.webp",
          "name": "Dr. Wiquar Ahmed",
          "creds": "MBBS, DA, FIPM, CIPS"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team98-1.webp",
          "name": "Dr. Roshan Adappa",
          "creds": "MBBS, MD (Anaesthesiology), FIASP, MMed -Pain Management (UK), EDPM (Belgium)"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team14-1.webp",
          "name": "Dr. Shubha V Hegde",
          "creds": "MBBS, MD, DNB(Anaesthesia), EDPM-1 (Europe), FIAPM, FIPM, CCEPC"
        },
        {
          "img": "/wp-content/uploads/2025/07/Dr.Tejaswini.webp",
          "name": "Dr. Tejaswini",
          "creds": "MBBS, MD, fellowship in Interventional Pain Management (FIPM)"
        }
      ],
      "cta": {
        "label": "Meet the Team",
        "href": "#contact"
      }
    },
    "awards": {
      "pill": "Awards & Recognition",
      "h2": "Recognised for clinical excellence and innovation in non-surgical pain management across India.",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/award-img.webp",
          "title": "Big FM Health Award 2023"
        },
        {
          "img": "/wp-content/uploads/2025/07/Frame-1919-1.webp",
          "title": "Dr. Swagatesh Bastia Honored in Times 40 Under 40"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team3-1-1.webp",
          "title": "Millennium Brilliance Awards 2023"
        }
      ]
    },
    "faqs": {
      "pill": "FAQs",
      "h2": "Know More About Us",
      "items": [
        {
          "q": "What are the common causes of chronic back pain?",
          "a": "Chronic back pain often results from disc degeneration, muscle strain, spinal stenosis, or nerve compression. Accurate diagnosis is essential to plan targeted non-surgical treatment for long-term relief.",
          "hidden": false
        },
        {
          "q": "How is back pain diagnosed at Alleviate?",
          "a": "We use detailed physical evaluations and advanced imaging techniques like MRI or ultrasound to identify the exact cause and guide the most effective, personalised treatment plan.",
          "hidden": false
        },
        {
          "q": "Are non-surgical treatments effective for back pain?",
          "a": "Yes, treatments like nerve blocks, regenerative injections, and physiotherapy are highly effective in relieving pain, reducing inflammation, and restoring movement without the need for surgery.",
          "hidden": false
        },
        {
          "q": "What are regenerative therapies for back pain?",
          "a": "Regenerative therapies such as PRP and prolotherapy stimulate natural healing of damaged tissues, reduce inflammation, and improve spinal function with minimal downtime and no surgical risks",
          "hidden": false
        },
        {
          "q": "How long does it take to see results?",
          "a": "Most patients experience noticeable pain relief within a few sessions. Recovery time depends on the condition’s severity and adherence to physiotherapy and lifestyle modifications.",
          "hidden": false
        },
        {
          "q": "Can back pain be permanently cured without surgery?",
          "a": "While some conditions are chronic, many patients achieve long-term relief through consistent non-surgical treatments, guided rehab, and posture correction strategies tailored to their daily activities and health needs.",
          "hidden": true
        }
      ],
      "moreLabel": "View More"
    },
    "contact": {
      "pill": "Contact Us",
      "h2": "Book An Appointment With A Pain Management Specialist",
      "img": "/wp-content/uploads/2025/07/contact-us-img.webp"
    },
    "footerBlurb": [
      "Alleviate is a pain management clinic in Bangalore.",
      "Our aim is to treat pain without surgery."
    ]
  },
  "knee-pain": {
    "slug": "knee-pain",
    "hero": {
      "bgDesktop": "/wp-content/uploads/2025/07/knee-pain-mobile-banner.jpg",
      "bgMobile": "/wp-content/uploads/2025/07/knee-pain-desktop-banner.jpg",
      "h1Lead": "Advanced Non-Surgical",
      "h1Rest": "Knee Pain Relief & Mobility Restoration",
      "sub": "Personalised knee pain treatments by expert doctors in Bangalore, focused on long-term relief without surgery",
      "buttons": [
        {
          "label": "Book Free Consultation",
          "href": "#form_section"
        },
        {
          "label": "Speak to a Specialist",
          "href": "#form_section"
        }
      ],
      "scroll": "Scroll"
    },
    "lead": {
      "pill": "Where Pain Ends and Healing Begins",
      "h2": "End Chronic Knee Pain Without Surgery",
      "para": "At Alleviate Pain Clinic, we treat acute and chronic knee pain using precise, minimally invasive procedures and regenerative medicine. Our focus is to relieve pain, restore joint function, slow degeneration, and help you move freely without surgery."
    },
    "keyFeatures": {
      "pill": "Clinic Highlights",
      "h2": "Why Our Patients Trust Us?",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/hospital-icon-1.svg",
          "text": "Minimally Invasive Procedures"
        },
        {
          "icon": "/wp-content/uploads/2025/07/surgery-icon-1.svg",
          "text": "Faster Recovery, Long-Term Relief"
        },
        {
          "icon": "/wp-content/uploads/2025/07/talent-management-icon-1.svg",
          "text": "Personalized Treatment Plans"
        },
        {
          "icon": "/wp-content/uploads/2025/07/money-icon-1.svg",
          "text": "Over 10,000 Patients Treated Successfully"
        }
      ]
    },
    "testimonials": {
      "pill": "Success Stories",
      "h2": "Discover how our non-surgical pain treatments have helped patients find lasting relief and restore their mobility.",
      "items": [
        {
          "poster": "/wp-content/uploads/2025/07/2.webp",
          "video": "/wp-content/uploads/2025/07/Testmonial-Gangadhar-vertical-HQ-1.mp4",
          "caption": "I could walk pain-free after just 2 sessions"
        },
        {
          "poster": "/wp-content/uploads/2025/07/3.webp",
          "video": "/wp-content/uploads/2025/07/Testmonial-Riyaz-ali-vertical-HQ-1.mp4",
          "caption": "I could walk pain-free after just 2 sessions"
        },
        {
          "poster": "/wp-content/uploads/2025/07/1.webp",
          "video": "/wp-content/uploads/2025/07/Testmonial-Arathi-rai-vertical-HQ-1-2.mp4",
          "caption": "No surgery, no downtime—just results."
        }
      ]
    },
    "approach": {
      "pill": "Our Approach",
      "h2": "Alleviate is distinguished by its skilled doctors, cutting-edge non-surgical treatments, and a patient-centric approach that prioritises lasting pain relief and improved mobility.",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/no-surgery-1.svg",
          "text": "No Surgery Required"
        },
        {
          "icon": "/wp-content/uploads/2025/07/Frame-2121453482.webp",
          "text": "45-Minute Day Procedures"
        },
        {
          "icon": "/wp-content/uploads/2025/07/loupe-2.webp",
          "text": "Root-Cause Diagnosis"
        },
        {
          "icon": "/wp-content/uploads/2025/07/healthcare-1-2.webp",
          "text": "Zero Hospitalization"
        },
        {
          "icon": "/wp-content/uploads/2025/07/occupational-therapy-2-1.webp",
          "text": "Proven, Research-Backed Therapies"
        }
      ]
    },
    "process": {
      "pill": "How It Works",
      "h2": "Our Diagnostic Approach",
      "steps": [
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "num": "1",
          "title": "Clinical History"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "num": "2",
          "title": "Physical Examination"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "num": "3",
          "title": "Functional & Biomechanical Assessment"
        },
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-1.svg",
          "num": "4",
          "title": "Special Orthopaedic Tests"
        },
        {
          "icon": "/wp-content/uploads/2025/07/performance-icons-1.svg",
          "num": "5",
          "title": "Imaging Studies"
        }
      ]
    },
    "conditions": {
      "pill": "Conditions We Treat",
      "h2": "Common Causes of Knee Pain",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/Group-1951-1.webp",
          "name": "Cartilage wear and degeneration",
          "body": "Cartilage degeneration causes pain, stiffness, and limited mobility. We offer regenerative therapies and guided injections for long-term relief without surgery in Bangalore."
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_200x200.webp",
          "name": "Osteoarthritis of the knee",
          "body": "Chronic joint inflammation leads to knee pain and reduced function. Alleviate offers regenerative therapy, bracing, and physiotherapy for non-surgical knee arthritis treatment."
        },
        {
          "img": "/wp-content/uploads/2025/08/Group-1324.webp",
          "name": "Meniscus injuries or tears",
          "body": "Meniscus injuries cause locking, swelling, and pain. We use PRP, image-guided injections, and rehab therapies to avoid surgery and restore knee function."
        },
        {
          "img": "/wp-content/uploads/2025/08/Group-1766.webp",
          "name": "Ligament injuries (ACL, PCL, MCL)",
          "body": "Partial ligament tears can be treated without surgery using proprioceptive training, rehab, and guided therapies tailored to restore knee stability and strength."
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_3_200x200.webp",
          "name": "Tendinitis and bursitis",
          "body": "Inflamed knee tendons cause pain and reduced activity. We offer rest, physiotherapy, and advanced therapies to treat tendonitis non-surgically and restore knee function."
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_2_200x200.webp",
          "name": "Post-traumatic knee pain",
          "body": "Overuse of the quadriceps tendon causes pain above the kneecap. Our team provides rehab, PRP therapy, and activity modification to relieve symptoms."
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_1_200x200.webp",
          "name": "Patellofemoral pain syndrome/ Chondromalacia patella",
          "body": "Softened kneecap cartilage causes grinding and discomfort. We offer non-surgical relief through physiotherapy, strengthening, and regenerative injections to improve patellar tracking."
        }
      ]
    },
    "treatments": {
      "pill": "Our Advanced Treatments",
      "h2": "Intra-articular Knee Injections",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "name": "Intra-articular Knee Injections",
          "img": "/wp-content/uploads/2025/07/11.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "name": "PRP Therapy",
          "img": "/wp-content/uploads/2025/07/9.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "name": "Stem Cell Therapy",
          "img": "/wp-content/uploads/2026/05/12151508e1-e1777714709246.jpg"
        },
        {
          "icon": "/wp-content/uploads/2025/07/performance-icons-1.svg",
          "name": "Prolotherapy",
          "img": "/wp-content/uploads/2025/07/8.webp"
        },
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "name": "Viscosupplementation (Hyaluronic Acid)",
          "img": "/wp-content/uploads/2026/05/718257aee8-e1777714218872.jpg"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "name": "Radiofrequency Ablation (RFA)",
          "img": "/wp-content/uploads/2026/05/Untitled-design-67-e1777714425667.png"
        },
        {
          "icon": "/wp-content/uploads/2025/07/performance-icons-1.svg",
          "name": "Physiotherapy & Gait Correction",
          "img": "/wp-content/uploads/2026/05/8fc069b3c5-e1777714518675.jpg"
        }
      ]
    },
    "doctors": {
      "pill": "Our Team",
      "h2": "Our expert doctors at Alleviate combine years of specialised experience in non-surgical pain management with a commitment to personalised care, helping patients achieve lasting relief and long-term recovery.",
      "items": [
        {
          "img": "/wp-content/uploads/2025/08/Our-team2-1.webp",
          "name": "Dr. Swagatesh Bastia",
          "creds": "MBBS, M S (Ortho), Fellow in Trauma and Orthopaedics (UK), Fellow in Pain Management."
        },
        {
          "img": "/wp-content/uploads/2025/08/Our-team3-1-2.webp",
          "name": "Dr. Faraz Ahmed Syed",
          "creds": "MBBS, MS (Orthopaedics), AO Spine Surgery Fellow (UK)"
        },
        {
          "img": "/wp-content/uploads/2025/08/SDr1-1-1.webp",
          "name": "Dr. Santoshi Kurada",
          "creds": "MBBS, MD, Fellow in Critical Care and Pain Medicine (UK)"
        },
        {
          "img": "/wp-content/uploads/2025/07/Dr.Tejaswini.webp",
          "name": "Dr. Tejaswini",
          "creds": "MBBS, MD, fellowship in Interventional Pain Management (FIPM)"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team14-1.webp",
          "name": "Dr. Shubha V Hegde",
          "creds": "MBBS, MD, DNB (Anaesthesia), EDPM-1 (Europe), FIAPM, FIPM, CCEPC"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team98-1.webp",
          "name": "Dr. Roshan Adappa",
          "creds": "MBBS, MD (Anaesthesiology), FIASP, MMed -Pain Management (UK), EDPM (Belgium)"
        },
        {
          "img": "/wp-content/uploads/2025/08/dr55-1.webp",
          "name": "Dr. Wiquar Ahmed",
          "creds": "MBBS, DA, FIPM, CIPS"
        }
      ],
      "cta": {
        "label": "Meet the Team",
        "href": "#contact"
      }
    },
    "awards": {
      "pill": "Awards & Recognition",
      "h2": "Celebrated for clinical expertise and pioneering non-surgical pain solutions trusted by patients across India.",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/award-img.webp",
          "title": "Big FM Health Award 2023"
        },
        {
          "img": "/wp-content/uploads/2025/07/Frame-1919-1.webp",
          "title": "Dr. Swagatesh Bastia Honored in Times 40 Under 40"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team3-1-1.webp",
          "title": "Millennium Brilliance Awards 2023"
        }
      ]
    },
    "faqs": {
      "pill": "FAQs",
      "h2": "Know More About Us",
      "items": [
        {
          "q": "What causes pain in the knee joint?",
          "a": "Knee pain can result from injuries, arthritis, overuse, obesity, or muscle imbalance. Accurate diagnosis is essential for effective, targeted treatment and long-term relief.",
          "hidden": false
        },
        {
          "q": "What causes sudden knee pain without any injury?",
          "a": "Sudden knee pain may stem from arthritis, gout, tendinitis, nerve issues, or overuse. Medical evaluation helps identify the cause and guide appropriate treatment.",
          "hidden": false
        },
        {
          "q": "Which treatment is best for knee pain?",
          "a": "Physical therapy, medications, PRP or steroid injections, and bracing work well. Treatment depends on the underlying cause; surgery is considered only if necessary.",
          "hidden": false
        },
        {
          "q": "Are non-surgical treatments effective for long-term knee pain relief?",
          "a": "Yes, non-surgical options like physiotherapy, PRP, and lifestyle changes offer lasting relief by addressing root causes and enhancing joint strength and mobility.",
          "hidden": false
        }
      ],
      "moreLabel": null
    },
    "contact": {
      "pill": "Contact Us",
      "h2": "Book An Appointment With A Pain Management Specialist",
      "img": "/wp-content/uploads/2025/07/contact-us-img.webp"
    },
    "footerBlurb": [
      "Alleviate is a pain management clinic in Bangalore.",
      "Our aim is to treat pain without surgery."
    ]
  },
  "shoulder-and-neck-pain": {
    "slug": "shoulder-and-neck-pain",
    "hero": {
      "bgDesktop": "/wp-content/uploads/2025/08/neck-and-solder-banner.jpg",
      "bgMobile": "/wp-content/uploads/2025/08/neck-and-solder.jpg",
      "h1Lead": "Expert Non‑Surgical",
      "h1Rest": "Shoulder & Neck Pain Relief in Bangalore",
      "sub": "Personalised treatment plans designed by specialists to resolve shoulder blade pain, neck stiffness, and chronic discomfort, restoring mobility and comfort without surgery.",
      "buttons": [
        {
          "label": "Book Free Consultation",
          "href": "#form_section"
        },
        {
          "label": "Speak to a Specialist",
          "href": "#form_section"
        }
      ],
      "scroll": "Scroll"
    },
    "lead": {
      "pill": "Where Pain Ends and Healing Begins",
      "h2": "Expert Non-Surgical Care for Shoulder and Neck Pain in Bangalore",
      "para": "We specialise in root cause pain relief treatments that help you avoid the need for surgery"
    },
    "keyFeatures": {
      "pill": "Clinic Highlights",
      "h2": "Why Our Patients Trust Us",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/hospital-icon-1.svg",
          "text": "Minimally Invasive Procedures"
        },
        {
          "icon": "/wp-content/uploads/2025/07/surgery-icon-1.svg",
          "text": "Faster Recovery, Long-Term Relief"
        },
        {
          "icon": "/wp-content/uploads/2025/07/talent-management-icon-1.svg",
          "text": "Personalized Treatment Plans"
        },
        {
          "icon": "/wp-content/uploads/2025/07/money-icon-1.svg",
          "text": "Over 10,000 Patients Treated Successfully"
        }
      ]
    },
    "testimonials": {
      "pill": "Success Stories",
      "h2": "Hear from real patients who have experienced lasting pain relief and improved mobility with our expert non-surgical treatments.",
      "items": [
        {
          "poster": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-164846.png",
          "video": "/wp-content/uploads/2026/05/Non-Surgical-Relief-for-Frozen-Shoulder-Pain-Our-Patients-Experience-Are-you-struggling-with-f.mp4",
          "caption": "Non-Surgical relief for frozen shoulder"
        },
        {
          "poster": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-164519.png",
          "video": "/wp-content/uploads/2026/05/Struggling-with-a-frozen-shoulder-can-be-frustrating-and-painful-but-theres-hope-In-this-hear.mp4",
          "caption": "I could walk pain-free after just 2 sessions"
        },
        {
          "poster": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-164702.png",
          "video": "/wp-content/uploads/2026/05/Frozen-Shoulder-Patient-Testimonial-Triple-Procedure-successstory-happypatientstoryIn-this.mp4",
          "caption": "No surgery, no downtime—just results."
        }
      ]
    },
    "approach": {
      "pill": "Our Approach",
      "h2": "Alleviate stands out with its patient-first approach, advanced non-surgical treatments, and a team of specialised doctors dedicated to long-term pain relief.",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/no-surgery-1.svg",
          "text": "No Surgery Required"
        },
        {
          "icon": "/wp-content/uploads/2025/07/Frame-2121453482.webp",
          "text": "45-Minute Day Procedures"
        },
        {
          "icon": "/wp-content/uploads/2025/07/loupe-2.webp",
          "text": "Root-Cause Diagnosis"
        },
        {
          "icon": "/wp-content/uploads/2025/07/healthcare-1-2.webp",
          "text": "Zero Hospitalization"
        },
        {
          "icon": "/wp-content/uploads/2025/07/occupational-therapy-2-1.webp",
          "text": "Proven, Research-Backed Therapies"
        }
      ]
    },
    "process": {
      "pill": "How It Works",
      "h2": "Our Treatment Process",
      "steps": [
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "num": "1",
          "title": "Clinical History"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "num": "2",
          "title": "Physical Examination"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "num": "3",
          "title": "Functional & Neuromuscular Assessment"
        },
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-1.svg",
          "num": "4",
          "title": "Special Orthopedic Tests"
        },
        {
          "icon": "/wp-content/uploads/2025/07/performance-icons-1.svg",
          "num": "5",
          "title": "Imaging Studies"
        }
      ]
    },
    "conditions": {
      "pill": "Neck Pain and Shoulder Pain Conditions",
      "h2": "Non-Surgical Care Options for 100+ Conditions",
      "items": [
        {
          "img": "/wp-content/uploads/2026/05/dfd17b311b-e1777721105916.jpg",
          "name": "Shoulder instability or dislocation",
          "body": "A herniated cervical disc can compress nerves, causing neck pain, stiffness, and radiating arm discomfort. Minimally invasive treatments help relieve symptoms without surgery."
        },
        {
          "img": "/wp-content/uploads/2026/05/15376b8b0d-e1777723324241.png",
          "name": "Overuse and postural dysfunction",
          "body": "Caused by nerve root compression, cervical radiculopathy leads to neck pain, tingling, or weakness in the arms. Image-guided nerve blocks offer effective non-surgical relief."
        },
        {
          "img": "/wp-content/uploads/2026/05/f64b49a084-e1777723636387.jpg",
          "name": "Labral tears",
          "body": "Inflamed or arthritic facet joints in the neck can limit movement and cause pain. Radiofrequency ablation and physiotherapy restore mobility and reduce inflammation."
        },
        {
          "img": "/wp-content/uploads/2025/08/side-frozen-shoulder3.webp",
          "name": "Frozen shoulder (adhesive capsulitis)",
          "body": "Wear and tear of cervical discs leads to neck stiffness and nerve irritation. Conservative treatments help manage pain and delay the need for surgery."
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_3.webp",
          "name": "Biceps tendinitis",
          "body": "Knotted neck muscles from stress or posture issues cause localised pain. Trigger point therapy and dry needling provide effective relief without medication."
        },
        {
          "img": "/wp-content/uploads/2025/08/image-1267.webp",
          "name": "Arthritis of glenohumeral joint",
          "body": "Age-related disc changes and arthritis result in cervical spondylitis, causing stiffness and nerve-related symptoms. Personalised physiotherapy and injections help manage pain long term."
        },
        {
          "img": "/wp-content/uploads/2025/08/image-1266.webp",
          "name": "Arthritis/ dysfunction of the acromioclavicular joint",
          "body": "Neck trauma from whiplash leads to instability and chronic pain. Multimodal rehabilitation and pain blocks support recovery without invasive procedures"
        },
        {
          "img": "/wp-content/uploads/2025/08/resized_1.webp",
          "name": "Shoulder impingement syndrome",
          "body": "Partial or complete tears in shoulder tendons cause pain, weakness, and limited motion. PRP therapy and physiotherapy promote healing without surgical intervention."
        },
        {
          "img": "/wp-content/uploads/2025/08/5.jpg",
          "name": "Rotator cuff tendinopathy and tears",
          "body": "Inflammation or degeneration of shoulder tendons causes persistent pain. Targeted physiotherapy and anti-inflammatory injections improve mobility and reduce inflammation."
        }
      ]
    },
    "treatments": {
      "pill": "Treatments Offered",
      "h2": "Experts in Non-Surgical & Minimally Invasive Treatments",
      "items": [
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "name": "Shoulder Joint Injections",
          "img": "/wp-content/uploads/2026/05/b2f695e958-e1777715693221.jpg"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "name": "Hyaluronic Acid (HA) Injections",
          "img": "/wp-content/uploads/2026/05/c500981f37-e1777716119531.jpg"
        },
        {
          "icon": "/wp-content/uploads/2025/07/insurance-plan-icon-1.svg",
          "name": "Radiofrequency Ablation",
          "img": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-152611-e1777715813260.png"
        },
        {
          "icon": "/wp-content/uploads/2025/07/avatar-img-2.svg",
          "name": "Suprascapular nerve block",
          "img": "/wp-content/uploads/2026/05/Screenshot-2026-05-02-152842.png"
        },
        {
          "icon": "",
          "name": "Physiotherapy & Postural Training",
          "img": "/wp-content/uploads/2026/05/2148836513-e1777716767234.jpg"
        },
        {
          "icon": "",
          "name": "Prolotherapy",
          "img": "/wp-content/uploads/2026/05/2149404727-e1777716690392.jpg"
        },
        {
          "icon": "/wp-content/uploads/2025/07/patient-icon-1.svg",
          "name": "Hydrodilatation for Frozen Shoulder",
          "img": "/wp-content/uploads/2026/05/15376b8b0d-e1777723324241.png"
        }
      ]
    },
    "doctors": {
      "pill": "Our Team",
      "h2": "Our experts at Alleviate Pain Clinic are highly qualified doctors with specialised training in non-surgical pain management. With years of experience, they are committed to delivering personalised care that targets the root cause of your pain.",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/Our-team2-1.webp",
          "name": "Dr. Swagatesh Bastia",
          "creds": "MBBS, M S (Ortho), Fellow in Trauma and Orthopaedics (UK), Fellow in Pain Management."
        },
        {
          "img": "/wp-content/uploads/2025/07/SDr1-1-1-2026-11.webp",
          "name": "Dr. Santoshi Kurada",
          "creds": "MBBS, MD, Fellow in Critical Care and Pain Medicine (UK)"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team3-1.webp",
          "name": "Dr. Faraz Ahmed Syed",
          "creds": "MBBS, MS (Orthopaedics), AO Spine Surgery Fellow (UK)"
        },
        {
          "img": "/wp-content/uploads/2025/07/dr55-1.webp",
          "name": "Dr. Wiquar Ahmed",
          "creds": "MBBS, DA, FIPM, CIPS"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team98-1.webp",
          "name": "Dr. Roshan Adappa",
          "creds": "MBBS, MD (Anaesthesiology), FIASP, MMed -Pain Management (UK), EDPM (Belgium)"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team14-1.webp",
          "name": "Dr. Shubha V Hegde",
          "creds": "MBBS, MD, DNB(Anaesthesia), EDPM-1 (Europe), FIAPM, FIPM, CCEPC"
        },
        {
          "img": "/wp-content/uploads/2025/07/Dr.Tejaswini.webp",
          "name": "Dr. Tejaswini",
          "creds": "MBBS, MD, fellowship in Interventional Pain Management (FIPM)"
        }
      ],
      "cta": {
        "label": "Meet the Team",
        "href": "#contact"
      }
    },
    "awards": {
      "pill": "Awards & Recognition",
      "h2": "Recognised for excellence in non-surgical pain management, Alleviate has earned multiple awards for its innovative treatments and patient-first approach.",
      "items": [
        {
          "img": "/wp-content/uploads/2025/07/award-img.webp",
          "title": "Big FM Health Award 2023"
        },
        {
          "img": "/wp-content/uploads/2025/07/Frame-1919-1.webp",
          "title": "Dr. Swagatesh Bastia Honored in Times 40 Under 40"
        },
        {
          "img": "/wp-content/uploads/2025/07/Our-team3-1-1.webp",
          "title": "Millennium Brilliance Awards 2023"
        }
      ]
    },
    "faqs": {
      "pill": "FAQs",
      "h2": "Know More About Us",
      "items": [
        {
          "q": "Is your treatment painful?",
          "a": "Most non-surgical treatments at Alleviate Pain Clinic are minimally invasive and well-tolerated. Discomfort, if any, is temporary and manageable. Our expert team uses image-guided techniques and local anaesthesia to ensure patient comfort throughout the procedure, promoting a smooth experience with little to no downtime.",
          "hidden": false
        },
        {
          "q": "Will I need surgery?",
          "a": "Surgery is rarely the first option. At Alleviate Pain Clinic, we focus on non-surgical, regenerative treatments for managing chronic pain. Most patients experience relief through our customised therapy plans. Surgery may be considered only if non-invasive options fail to deliver the desired outcome, which is uncommon.",
          "hidden": false
        },
        {
          "q": "How long is the recovery?",
          "a": "Recovery time varies by treatment and individual response, but most non-surgical procedures allow patients to resume light activity within a few days. Complete healing and improvement may take a few weeks. Our approach ensures faster recovery compared to surgical alternatives, with continuous follow-up to monitor progress.",
          "hidden": false
        },
        {
          "q": "Do you accept insurance?",
          "a": "Yes, Alleviate Pain Clinic accepts many leading insurance providers for pain management services. Coverage depends on your plan and the recommended treatment. Our administrative team assists with insurance queries, pre-authorisations, and paperwork to make your experience as seamless and stress-free as possible.",
          "hidden": false
        },
        {
          "q": "What are the common causes of shoulder pain?",
          "a": "The causes of shoulder pain may include a rotator cuff injury, a frozen shoulder, bursitis, tendinitis, a labral tear, and arthritis. It is also caused by overuse, trauma, poor posture, and repetitive motion. An accurate diagnosis is essential to identify the cause and implement the correct non-surgical treatment plan.",
          "hidden": false
        },
        {
          "q": "How do I know if my shoulder pain is serious?",
          "a": "Any shoulder pain that lasts longer than two weeks, limits motion, leaves the patient feeling weak or numb, or is swollen, red, or accompanied by fever can be considered serious. An acute injury, audible pop, or failure to lift the arm merits a prompt medical examination to exclude ligament or tendon injury.",
          "hidden": true
        },
        {
          "q": "What non-surgical treatments are available for shoulder pain at Alleviate?",
          "a": "Alleviate Pain Clinic provides many non-surgical approaches to treatment, such as physiotherapy, ultrasound-guided injections, PRP therapy, stem cell therapy, prolotherapy, as well as the Triple Procedure. These are localised therapies that aim at preventing inflammation, reintegrating healing, symmetrical movement, and preventing invasive surgical operations and long recovery periods.",
          "hidden": true
        },
        {
          "q": "How long does it take to recover from shoulder pain without surgery?",
          "a": "The time of recovery varies with the seriousness of the condition and the kind of treatment to be administered. With a few weeks of physiotherapy and/or regenerative treatments such as PRP or prolotherapy, mild cases can be improved; however, chronic conditions such as frozen shoulder or rotator cuff tendinitis can take a few months to improve.",
          "hidden": true
        },
        {
          "q": "What is a frozen shoulder, and how is it treated?",
          "a": "Frozen shoulder, also known as adhesive capsulitis, is a condition that entails both stiffness and pain, as the shoulder capsule thickens. Physiotherapy is used to regain mobility, injection of anti-inflammatory medications, and regeneration treatments such as PRP or prolotherapy. Prompt treatment at Alleviate Pain Clinic is of great benefit in the long run and helps to prevent surgical intervention.",
          "hidden": true
        },
        {
          "q": "What are the most common causes of neck pain?",
          "a": "The pain in the neck is normally associated with muscle strain, poor postural habits of the body, cervical spondylosis, disc bulges, injuries, as well as nerve pinches. Excessive screen time, along with poor ergonomics, might also cause multiple problems.",
          "hidden": true
        },
        {
          "q": "When should I see a doctor for neck pain?",
          "a": "A neck pain specialist should be consulted when neck pain lasts longer than a few days, or radiates to the arms, alongside the feeling of numbness, weakness, or headache, fever, or inability to move the neck.",
          "hidden": true
        },
        {
          "q": "Can neck pain be treated without surgery?",
          "a": "Yes, the majority of cases of neck pain are non-surgically dealt with the help of physiotherapy, medications, injections, posture correction, and lifestyle changes. Only severe or progressive neurological symptoms are amenable to surgery.",
          "hidden": true
        },
        {
          "q": "Is poor posture a major reason for chronic neck pain?",
          "a": "Poor posture and, in particular, forward head posture due to screen use will increase stress on neck muscles and joints, resulting in chronic straining, tightness, and degenerative changes with time.",
          "hidden": true
        },
        {
          "q": "How does Alleviate Clinic treat neck pain?",
          "a": "Alleviate Clinic adopts non-surgical neck pain treatment procedures such as physiotherapy, image-guided injection, radiofrequency ablations, medications, and posture modifications to manage neck pain successfully without performing surgery.",
          "hidden": true
        },
        {
          "q": "How do I know my neck pain is serious?",
          "a": "The presence of arm numbness, weakness, shooting pain, trauma, fever, or balance problems with the neck pain is serious. These are symptoms that point toward nerve or spinal involvement.",
          "hidden": true
        },
        {
          "q": "What happens if neck pain is left untreated?",
          "a": "Neck pain that is not treated may result in chronic pain, loss of mobility, nerve damage, as well as lasting alterations in posture. Early neck pain treatment is crucial to prevent further complications.",
          "hidden": true
        }
      ],
      "moreLabel": "View More"
    },
    "contact": {
      "pill": "Contact Us",
      "h2": "Book An Appointment With A Pain Management Specialist",
      "img": "/wp-content/uploads/2025/07/contact-us-img.webp"
    },
    "footerBlurb": [
      "Where Pain Ends and Healing Begins",
      "Expert Non-Surgical Care for Shoulder and Neck Pain in Bangalore",
      "We specialise in root cause pain relief treatments that help you avoid the need for surgery."
    ]
  }
});

/**
 * Chrome shared by all three pages: header, footer, exit popup, sticky tab.
 *
 * The strings are the landing pages' own, which is why this does not reuse
 * data/site.ts — the campaign pages write the phone number without its internal
 * space and spell the branch "Sadashiva Nagar" where the main site spells it
 * "Sadashivanagar". Reconciling them here would be a content change, not a copy.
 */
export const classicSite = {
  logo: "/wp-content/uploads/2025/07/logo.webp",
  // The general enquiry line, same as data/site.ts. The original printed a
  // mobile here while its own exit popup gave 080-25256878; both now agree.
  phone: "080-25256878",
  phoneHref: "tel:+918025256878",
  email: "help@alleviatepain.in",
  /** Two columns in the footer, exactly as the original splits them. */
  branchColumns: [
    ["Whitefield", "Indiranagar", "Dasarahalli"],
    ["Jayanagar", "Sadashiva Nagar"],
  ],
  /** Options of the "Select Branch" dropdown, in the original's order. */
  branchOptions: ["Sadashiva Nagar", "Indiranagar", "Dasarahalli", "Jayanagar", "Whitefield"],
  locateHeading: "Locate Us",
  /** Plain text on the original, not links. */
  footerLegal: ["Privacy Policy", "Terms and Conditions"],
  stickyTab: "Book An Appointment",
  exitPopup: {
    img: "/wp-content/uploads/2025/08/doctor-icon.png",
    title: ["Wait! Don’t", "Leave in Pain!"],
    body: "We’re just call away from helping you live pain-free.",
    callLine: "Call now for a consultation 080-25256878",
    ctaLabel: "Call Us Now",
    ctaHref: "tel:08025256878",
    footnote: "Limited Slots Available Today",
  },
} as const;
