// Concern dropdown options (booking form). The page's own concern is listed first.
//
// WHY its own file: every booking form is a client component (through
// components/ui/useBookingLead.ts). These eleven strings lived in
// data/conditionPages.ts, so that whole file, 82 KB of copy for ten condition
// pages, went to the browser on every route. Keep this file free of imports.
// tests/lp-pages.spec.ts fails if that copy is in a script again.
export const concernOptions = [
  "Knee Pain",
  "Back Pain",
  "Neck Pain",
  "Shoulder Pain",
  "Elbow Pain",
  "Hand & Wrist Pain",
  "Hip Pain",
  "Foot & Ankle Pain",
  "Headaches",
  "Chronic Pain",
  "Other",
];
