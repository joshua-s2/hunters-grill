import { Metadata } from "next"
import { notFound } from "next/navigation"

import { getCategoryByHandle } from "@lib/data/categories"
import { buildPageMetadata } from "@lib/util/page-metadata"
import { toJsonLd } from "@lib/util/product-structured-data"
import { getSiteOrigin } from "@lib/util/site"
import { buildBreadcrumbs } from "@lib/util/site-structured-data"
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

  return buildPageMetadata({
    countryCode,
    path: `/categories/${category.handle}`,
    title: category.name,
    description:
      category.description ||
      `${category.name}, made fresh and frozen for delivery to mainland Great Britain.`,
  })
}

export default async function CategoryPage(props: Props) {
  const { category: path, countryCode } = await props.params
  const category = await getCategoryByHandle(path)

  if (!category) {
    notFound()
  }

  const breadcrumbs = buildBreadcrumbs(
    `${await getSiteOrigin()}/${countryCode}`,
    [
      { name: "Shop", path: "/store" },
      { name: category.name, path: `/categories/${category.handle}` },
    ]
  )

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: toJsonLd(breadcrumbs) }}
      />
      <StoreTemplate countryCode={countryCode} category={category} />
    </>
  )
}
