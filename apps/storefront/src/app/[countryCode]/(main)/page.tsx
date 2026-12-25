import { Metadata } from "next"

import { BRAND } from "@lib/brand"
import { listCatalogue } from "@lib/data/catalogue"
import { getRegion, listRegions } from "@lib/data/regions"
import { buildPageMetadata } from "@lib/util/page-metadata"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes } from "@lib/util/site"
import { buildSiteStructuredData } from "@lib/util/site-structured-data"
import Catering from "@modules/home/components/catering"
import ExperienceBand from "@modules/home/components/experience-band"
import Favourites from "@modules/home/components/favourites"
import Hero from "@modules/home/components/hero"
import Highlights from "@modules/home/components/highlights"
import Marquee from "@modules/home/components/marquee"
import PartyBand, { PARTY_CATEGORY } from "@modules/home/components/party-band"
import Story from "@modules/home/components/story"
import { notFound } from "next/navigation"

// Shows the next dispatch date, which a saved copy of the page could get wrong.
export const dynamic = "force-dynamic"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params
  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])

  const metadata = await buildPageMetadata({
    countryCode,
    path: "",
    title: "Suya and African BBQ delivered",
    description: BRAND.description,
  })

  return {
    ...metadata,
    alternates: {
      ...metadata.alternates,
      languages: {
        ...Object.fromEntries(
          listCountryCodes(regions).map((code) => [
            `en-${code.toUpperCase()}`,
            `${origin}/${code}`,
          ])
        ),
        "x-default": origin,
      },
    },
  }
}

export default async function Home(props: {
  params: Promise<{ countryCode: string }>
}) {
  const params = await props.params

  const { countryCode } = params

  const region = await getRegion(countryCode)

  if (!region) {
    notFound()
  }

  const { categories, products } = await listCatalogue(countryCode)

  const [origin, regions] = await Promise.all([getSiteOrigin(), listRegions()])
  const homeUrl = `${origin}/${countryCode}`
  const structuredData = buildSiteStructuredData({ origin, homeUrl, regions })

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(structuredData) }}
      />
      <Hero />
      <Marquee />
      <Highlights />
      <Favourites categories={categories} products={products} region={region} />
      <PartyBand
        platters={products.filter((p) =>
          p.categories?.some((c) => c.handle === PARTY_CATEGORY)
        )}
      />
      <ExperienceBand />
      <Catering />
      <Story />
    </>
  )
}
