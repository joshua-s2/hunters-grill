/**
 * Business details used in emails. The storefront has its own copy in
 * apps/storefront/src/lib/brand.ts: change both together.
 */
export const BRAND = {
  name: "The Hunters' Grill",
  /** Must match the Companies House register exactly. */
  legalName: "The Hunters Grill Group Limited",
  companyNumber: "12174316",
  registeredOffice: "11 Minorca Grove, Milton Keynes, MK5 7FU",
  email: "thehuntersgrilluk@gmail.com",
  whatsappNumber: "447949028741",
  whatsappDisplay: "07949 028741",
  instagram: "https://www.instagram.com/thehunters_grill",
} as const

/** UK companies must show this on their website and in their emails. */
export const COMPANY_DETAILS = `${BRAND.legalName}. Registered in England and Wales, company number ${BRAND.companyNumber}. Registered office: ${BRAND.registeredOffice}.`
