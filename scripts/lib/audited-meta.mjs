/**
 * The client's audited meta titles and descriptions, keyed by URL path.
 *
 * These came from an SEO sheet the client had written and checked against
 * Google's rendered widths; they are purpose-written snippets that carry the
 * Bangalore/Bengaluru terms these pages rank for and end on a call to action.
 * Wherever one exists it beats anything extracted from the page body, which
 * reads like body text rather than a snippet — the celiac plexus block page
 * otherwise opens "What is a Celiac Plexus Block? Celiac plexus blocks are
 * injections of…" and the lumbar injections one truncates mid-sentence.
 *
 * They live here, in the migration input, because they used to live only in the
 * generated output: commit 963b173 hand-edited data/treatments.ts and
 * data/contentPages.ts, so the next re-run of either generator silently threw
 * the client's copy away and replaced it with the extracted version. Anything
 * that must survive a regeneration has to be an input to it.
 */
export const AUDITED_META = {
  "/non-surgical-injections-and-blocks/celiac-plexus-block/": {
    metaTitle: "Celiac Plexus Block in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Relieve chronic abdominal pain with a celiac plexus block in Bangalore. Advanced, minimally invasive pain management at Alleviate Pain Clinic, Bengaluru.",
  },
  "/non-surgical-injections-and-blocks/facet-injections/": {
    metaTitle: "Facet Joint Injections in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Get lasting relief from spinal joint pain with facet injections in Bangalore. Minimally invasive treatment at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/non-surgical-injections-and-blocks/lumbar-injections/": {
    metaTitle: "Lumbar Injections for Back Pain in Bangalore | Alleviate",
    metaDesc: "Get targeted relief from lower back pain with lumbar injections in Bangalore. Minimally invasive treatment at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/non-surgical-injections-and-blocks/occipital-nerve-block/": {
    metaTitle: "Occipital Nerve Block for Migraines & Headaches in Bangalore",
    metaDesc: "Get fast, lasting relief from chronic migraines and headaches with an occipital nerve block in Bangalore. Advanced care at Alleviate Pain Clinic, Bengaluru.",
  },
  "/non-surgical-injections-and-blocks/stellate-ganglion-block/": {
    metaTitle: "Stellate Ganglion Block in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Get relief from complex regional pain syndrome with a stellate ganglion block in Bangalore. Advanced treatment at Alleviate Pain Clinic, Bengaluru.",
  },
  "/non-surgical-injections-and-blocks/superior-hypogastric-plexus-block/": {
    metaTitle: "Superior Hypogastric Plexus Block in Bangalore | Alleviate",
    metaDesc: "Relieve chronic pelvic pain with a superior hypogastric plexus block in Bangalore. Advanced, minimally invasive care at Alleviate Pain Clinic, Bengaluru.",
  },
  "/non-surgical-injections-and-blocks/sympathetic-nerve-block/": {
    metaTitle: "Sympathetic Nerve Block in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Get relief from nerve-related chronic pain with a sympathetic nerve block in Bangalore. Advanced treatment at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/non-surgical-injections-and-blocks/trigger-point-injections/": {
    metaTitle: "Trigger Point Injections in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Relieve muscle knots and myofascial pain with trigger point injections in Bangalore. Effective treatment at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/non-surgical-injections-and-blocks/ultrasound-guided-joint-injection/": {
    metaTitle: "Ultrasound-Guided Joint Injections in Bangalore | Alleviate",
    metaDesc: "Get precise, effective joint pain relief with ultrasound-guided injections in Bangalore. Advanced technology at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/radiofrequency-ablation/": {
    metaTitle: "Radiofrequency Ablation in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Get long-lasting pain relief with radiofrequency ablation in Bangalore. Used for spine, joint & nerve pain at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/radiofrequency-ablation/cervical-facet-radiofrequency-ablation/": {
    metaTitle: "Cervical Facet Radiofrequency Ablation in Bangalore | Alleviate",
    metaDesc: "Get long-term relief from neck and facet joint pain with cervical facet radiofrequency ablation in Bangalore. Advanced care at Alleviate Pain Clinic, Bengaluru.",
  },
  "/endoscopic-spine-procedure/": {
    metaTitle: "Endoscopic Spine Surgery in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Get minimally invasive endoscopic spine surgery in Bangalore for faster recovery and less pain. Advanced spine care at Alleviate Pain Clinic, Bengaluru.",
  },
  "/endoscopic-spine-procedure/endoscopic-discectomy/": {
    metaTitle: "Endoscopic Discectomy in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Minimally invasive endoscopic discectomy for herniated disc pain in Bangalore. Faster recovery with Bengaluru's advanced spine care specialists.",
  },
  "/endoscopic-spine-procedure/endoscopic-lumbar-foraminotomy/": {
    metaTitle: "Endoscopic Lumbar Foraminotomy in Bangalore | Alleviate",
    metaDesc: "Get minimally invasive endoscopic lumbar foraminotomy for nerve compression pain in Bengaluru. Advanced spine care at Alleviate Pain Clinic, Bangalore.",
  },
  "/chiropractic-treatment/": {
    metaTitle: "Chiropractic Treatment in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Experience expert chiropractic care in Bangalore for back, neck, and joint pain. Alleviate Pain Clinic, Bengaluru's trusted chiropractic specialists.",
  },
  "/pain-psychology/": {
    metaTitle: "Pain Psychology & Counselling in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Manage chronic pain's emotional impact with expert pain psychology support in Bangalore. Holistic care at Alleviate Pain Clinic, Bengaluru. Book a session.",
  },
  "/kyphoplasty/": {
    metaTitle: "Kyphoplasty in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Get relief from painful spinal compression fractures with kyphoplasty in Bangalore. Restore spinal strength at Alleviate Pain Clinic, Bengaluru. Book now.",
  },
  "/conditions/": {
    metaTitle: "Pain Conditions We Treat in Bangalore | Alleviate Pain Clinic",
    metaDesc: "Explore the full range of pain conditions treated at Alleviate Pain Clinic, Bangalore. Expert, non-surgical care for chronic and acute pain in Bengaluru.",
  },
};

/** The audited pair for a URL path, or undefined where the sheet has none. */
export const auditedMeta = (urlPath) => AUDITED_META[urlPath];
