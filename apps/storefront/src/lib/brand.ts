/** Business details shown across the shop. Change them here, not in the pages. */
export const BRAND = {
  name: "The Hunters' Grill",
  /** Used in page titles, so people searching for the UK shop can tell it apart. */
  searchName: "The Hunters' Grill UK",
  /** Must match the Companies House register exactly. */
  legalName: "The Hunters Grill Group Limited",
  companyNumber: "12174316",
  registeredOffice: "11 Minorca Grove, Milton Keynes, MK5 7FU",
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

/** UK companies must show this on their website and in their emails. */
export const COMPANY_DETAILS = `${BRAND.legalName}. Registered in England and Wales, company number ${BRAND.companyNumber}. Registered office: ${BRAND.registeredOffice}.`

/** WhatsApp chat link, optionally with the message already typed in. */
export const whatsappLink = (message?: string) =>
  `https://wa.me/${BRAND.whatsappNumber}${
    message ? `?text=${encodeURIComponent(message)}` : ""
  }`
