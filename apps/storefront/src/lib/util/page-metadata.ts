import { BRAND } from "@lib/brand"
import { Metadata } from "next"

import { getSiteOrigin, STORE_NAME } from "./site"

/** Shown when a page is shared and has no picture of its own. */
export const SHARE_IMAGE = {
  url: "/opengraph-image.jpg",
  width: 1200,
  height: 630,
  alt: `${BRAND.name} logo`,
}

/**
 * Title, description, main address and sharing details for a page. `path` has
 * no country code or query, so filtered and sorted views all point search
 * engines at the one page.
 */
export const buildPageMetadata = async ({
  countryCode,
  path,
  title,
  description,
}: {
  countryCode: string
  path: string
  title: string
  description: string
}): Promise<Metadata> => {
  const url = `${await getSiteOrigin()}/${countryCode}${path}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      type: "website",
      siteName: STORE_NAME,
      locale: "en_GB",
      title: `${title} | ${BRAND.searchName}`,
      description,
      url,
      images: [SHARE_IMAGE],
    },
  }
}
