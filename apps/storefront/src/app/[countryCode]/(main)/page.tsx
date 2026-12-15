import { Metadata } from "next"

import { BRAND } from "@lib/brand"
import { listCatalogue } from "@lib/data/catalogue"
import { getRegion, listRegions } from "@lib/data/regions"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin, listCountryCodes, STORE_NAME } from "@lib/util/site"
import { buildRegionsReturnPolicies } from "@lib/util/store-policies"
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

  return {
    title: { absolute: `${BRAND.name} | ${BRAND.tagline}` },
    description: BRAND.description,
    alternates: {
      canonical: `${origin}/${countryCode}`,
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
  const returnPolicies = buildRegionsReturnPolicies(regions)
  const structuredData = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: STORE_NAME,
      url: origin,
      logo: `${origin}/brand/logo-colour.png`,
      email: BRAND.email,
      sameAs: [BRAND.instagram, BRAND.tiktok],
      ...(returnPolicies.length
        ? { hasMerchantReturnPolicy: returnPolicies }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: STORE_NAME,
      url: homeUrl,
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
