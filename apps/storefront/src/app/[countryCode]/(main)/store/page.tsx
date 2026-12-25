import { Metadata } from "next"

import { buildPageMetadata } from "@lib/util/page-metadata"
import StoreTemplate from "@modules/store/templates"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params

  return buildPageMetadata({
    countryCode,
    path: "/store",
    title: "Shop suya, BBQ and smoked meats",
    description:
      "Suya, BBQ poultry, smoked meats and party platters, made fresh and frozen for delivery to mainland Great Britain.",
  })
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params

  return <StoreTemplate countryCode={countryCode} />
}
