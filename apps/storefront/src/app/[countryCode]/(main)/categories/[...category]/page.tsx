import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import { getSiteOrigin } from "@lib/util/site"
import StoreTemplate from "@modules/store/templates"

type Props = {
  params: Promise<{ category: string[]; countryCode: string }>
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { category: path, countryCode } = await props.params
  const category = await getCategoryByHandle(path)

  if (!category) {
    notFound()
  }

  return {
    title: category.name,
    description:
      category.description ||
      `${category.name}, made fresh and frozen for delivery to mainland Great Britain.`,
    alternates: {
      canonical: `${await getSiteOrigin()}/${countryCode}/categories/${category.handle}`,
    },
  }
}

export default async function CategoryPage(props: Props) {
  const { category: path, countryCode } = await props.params
  const category = await getCategoryByHandle(path)

  if (!category) {
    notFound()
  }

  return <StoreTemplate countryCode={countryCode} category={category} />
}
