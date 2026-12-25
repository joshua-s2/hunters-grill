import { BRAND } from "@lib/brand"
import { HttpTypes } from "@medusajs/types"

import { STORE_NAME } from "./site"
import { buildRegionsReturnPolicies } from "./store-policies"

/**
 * The business and the website, for search engines. It's an online store, not a
 * local business: customers can't visit, so no address is given.
 */
export const buildSiteStructuredData = ({
  origin,
  homeUrl,
  regions,
}: {
  origin: string
  homeUrl: string
  regions: HttpTypes.StoreRegion[]
}) => {
  const returnPolicies = buildRegionsReturnPolicies(regions)

  return [
    {
      "@context": "https://schema.org",
      "@type": "OnlineStore",
      "@id": `${origin}/#store`,
      name: STORE_NAME,
      alternateName: BRAND.searchName,
      legalName: BRAND.legalName,
      description: BRAND.description,
      url: origin,
      logo: `${origin}/brand/logo-colour.png`,
      email: BRAND.email,
      telephone: `+${BRAND.whatsappNumber}`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer service",
        email: BRAND.email,
        telephone: `+${BRAND.whatsappNumber}`,
        areaServed: "GB",
        availableLanguage: "en",
      },
      areaServed: { "@type": "Country", name: "United Kingdom" },
      sameAs: [BRAND.instagram, BRAND.tiktok],
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      alternateName: BRAND.searchName,
      url: origin,
      publisher: { "@id": `${origin}/#store` },
      potentialAction: {
        "@type": "SearchAction",
        target: {
          "@type": "EntryPoint",
          urlTemplate: `${homeUrl}/search?q={search_term_string}`,
        },
        "query-input": "required name=search_term_string",
      },
    },
  ]
}

/** Where a page sits in the shop, from the home page down. */
export const buildBreadcrumbs = (
  homeUrl: string,
  steps: { name: string; path: string }[]
) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [{ name: "Home", path: "" }, ...steps].map(
    ({ name, path }, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name,
      item: `${homeUrl}${path}`,
    })
  ),
})
