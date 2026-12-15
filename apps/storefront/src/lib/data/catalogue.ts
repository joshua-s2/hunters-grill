import { HttpTypes } from "@medusajs/types"
import { listCategories } from "./categories"
import { listProducts } from "./products"

const PAGE_SIZE = 100

const hasPrice = (product: HttpTypes.StoreProduct) =>
  !!product.variants?.some((v) => v.calculated_price?.calculated_amount)

/** Top-level categories in the order set in Medusa Admin. */
export const listShopCategories = async () =>
  (
    await listCategories({
      fields: "id,name,handle,description,rank,parent_category_id",
      order: "rank",
    })
  ).filter((category) => !category.parent_category_id)

/**
 * Every product, in category order. Within a category, products with a price
 * come before "price on request" ones, then by title.
 */
export const listCatalogue = async (countryCode: string) => {
  const categories = await listShopCategories()

  const products: HttpTypes.StoreProduct[] = []
  for (let page: number | null = 1; page; ) {
    const { response, nextPage } = await listProducts({
      pageParam: page,
      countryCode,
      queryParams: { limit: PAGE_SIZE },
    })
    products.push(...response.products)
    page = nextPage
  }

  const rank = new Map(categories.map((category, i) => [category.id, i]))
  const rankOf = (product: HttpTypes.StoreProduct) =>
    Math.min(
      categories.length,
      ...(product.categories ?? []).map((c) => rank.get(c.id) ?? categories.length)
    )

  products.sort(
    (a, b) =>
      rankOf(a) - rankOf(b) ||
      Number(hasPrice(b)) - Number(hasPrice(a)) ||
      a.title.localeCompare(b.title)
  )

  return { categories, products }
}
