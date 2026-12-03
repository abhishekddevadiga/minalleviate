import { str, txt, links } from "./fields.js";

// One document: the details every page shares.
export const siteSettings = {
  name: "siteSettings",
  title: "Site settings",
  type: "document",
  fields: [
    str("name", "Clinic name"),
    str("phone", "Main phone number", {
      description: "Shown in the header, the call buttons and the booking form, e.g. 080-25256878. Each clinic's own number is on the clinic.",
    }),
    str("whatsappNumber", "WhatsApp number", { description: "Digits only, country code first, e.g. 919620244761." }),
    txt("footerBlurb", "Footer text", 3),
    {
      name: "socialLinks",
      title: "Social media",
      type: "array",
      of: [
        {
          name: "social",
          type: "object",
          fields: [
            str("label", "Network", { options: { list: ["YouTube", "Instagram", "Facebook", "LinkedIn", "X"] } }),
            str("href", "Link"),
          ],
          preview: { select: { title: "label", subtitle: "href" } },
        },
      ],
    },
    links("footerExplore", "Footer: Explore links"),
    links("footerConditions", "Footer: Conditions links"),
  ],
  preview: { prepare: () => ({ title: "Site settings" }) },
};
