/** Business details shown across the shop. Change them here, not in the pages. */
export const BRAND = {
  name: "The Hunters' Grill",
  legalName: "The Hunters' Grill Group Limited",
  tagline: "Authentic African flavour, made with passion",
  description:
    "African-inspired grilled favourites, suya and smoked meats, made fresh, frozen and delivered to mainland Great Britain. Event catering available.",
  email: "thehuntersgrilluk@gmail.com",
  whatsappNumber: "447949028741",
  whatsappDisplay: "07949 028741",
  instagram: "https://www.instagram.com/thehunters_grill",
  instagramHandle: "@thehunters_grill",
  tiktok: "https://www.tiktok.com/@thehuntersgrill",
} as const

/** WhatsApp chat link, optionally with the message already typed in. */
export const whatsappLink = (message?: string) =>
  `https://wa.me/${BRAND.whatsappNumber}${
    message ? `?text=${encodeURIComponent(message)}` : ""
  }`
