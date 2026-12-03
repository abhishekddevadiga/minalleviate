// The site-wide settings as they were before Sanity: the copy the site falls
// back on when Sanity is not connected, and what the one-time import copied
// into the "Site settings" document (studio/scripts/build-import.mjs).
//
// Edit these in Sanity once it is connected. data/site.ts lays the Sanity
// version over this one.

export const localSite = {
  name: "Alleviate Pain Clinic",
  /**
   * The general enquiry line. Every CTA that is not tied to a branch reads it
   * — the header, the sticky bar, the floating call button, the exit popup,
   * the contact page and the booking form's failure message. Written the way
   * the clinic prints it; the tel: link is built from it (data/site.ts).
   *
   * The five branch numbers live with the clinics and are NOT this.
   */
  phone: "080-25256878",
  /** WhatsApp number, digits only, country code first. */
  whatsappNumber: "919620244761",
  footerBlurb:
    "Non-surgical pain management in Bangalore. We treat chronic pain and restore mobility using modern, minimally invasive techniques.",
  /**
   * The footer's "Explore" column — the old site's "Quick Links", which is what
   * people look for down here.
   *
   * "About Us" used to point at /#about, a band on the home page, so the footer
   * link and the header link of the same name went to two different places and
   * the real /about-us page was reachable only from the header dropdown. It now
   * points at the page. Testimonials and Media are listed for the same reason:
   * both are pages a visitor goes looking for by name, and neither had a footer
   * entry.
   */
  footerExplore: [
    { label: "Conditions", href: "/conditions/" },
    { label: "Treatments", href: "/treatment/" },
    { label: "About Us", href: "/about-us/" },
    { label: "Our Team", href: "/our-team/" },
    { label: "Testimonials", href: "/testimonials/" },
    { label: "Awards", href: "/awards/" },
    { label: "Media", href: "/media/" },
    { label: "Blog", href: "/blog/" },
  ],
  footerConditions: [
    { label: "Back & Spine", href: "/back-and-spine-pain/" },
    { label: "Neck Pain", href: "/neck-pain/" },
    { label: "Shoulder Pain", href: "/shoulder-pain/" },
    { label: "Knee Pain", href: "/knee-pain/" },
    { label: "Headaches", href: "/headaches/" },
  ],
  /**
   * Social profiles, as the old site's footer listed them — the new footer had
   * none at all, so the clinic's channels were unreachable from the site.
   *
   * The YouTube handle is NOT the one the old site links to. Its
   * @alleviatepainmanagement2656 now returns 404: the channel was renamed and
   * every link to it on the old site was left pointing at a dead page. Verified
   * live at the handle below.
   *
   * These also feed the sameAs array in the organisation JSON-LD, which is how
   * search engines tie the site to the channels — so a dead handle there was
   * costing more than a broken click.
   */
  socialLinks: [
    { label: "YouTube", href: "https://www.youtube.com/@alleviatepainclinic" },
    { label: "Instagram", href: "https://www.instagram.com/alleviatepainclinic/" },
    { label: "Facebook", href: "https://www.facebook.com/alleviatepainclinic" },
    { label: "LinkedIn", href: "https://www.linkedin.com/company/alleviate-pain-management-center/" },
    { label: "X", href: "https://x.com/alleviateclinic" },
  ],
};
