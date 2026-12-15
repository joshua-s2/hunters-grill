import { listCatalogue } from "@lib/data/catalogue"
import { HttpTypes } from "@medusajs/types"
import ProductGrid from "@modules/store/components/product-grid"

const SHOWN = 4

/** Products from the same category first, then the rest of the shop. */
export default async function RelatedProducts({
  product,
  countryCode,
}: {
  product: HttpTypes.StoreProduct
  countryCode: string
}) {
  const { products } = await listCatalogue(countryCode)
  const categoryIds = new Set(product.categories?.map((c) => c.id))
  const isSameCategory = (p: HttpTypes.StoreProduct) =>
    !!p.categories?.some((c) => categoryIds.has(c.id))

  const others = products.filter((p) => p.id !== product.id)
  const related = [
    ...others.filter(isSameCategory),
    ...others.filter((p) => !isSameCategory(p)),
  ].slice(0, SHOWN)

  if (!related.length) {
    return null
  }

  return (
    <section>
      <h2 className="section-title mb-6">You might also like</h2>
      <ProductGrid products={related} />
    </section>
  )
}
