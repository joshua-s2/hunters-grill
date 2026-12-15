import { Metadata } from "next"

import StoreTemplate from "@modules/store/templates"

export const metadata: Metadata = {
  title: "Shop",
  description:
    "Suya, BBQ poultry, smoked meats and party platters, made fresh and frozen for delivery.",
}

export default async function StorePage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params

  return <StoreTemplate countryCode={countryCode} />
}
