import { listCatalogue } from "@lib/data/catalogue"
import { HttpTypes } from "@medusajs/types"
import CategoryTabs from "@modules/store/components/category-tabs"
import DispatchNote from "@modules/store/components/dispatch-note"
import ProductGrid from "@modules/store/components/product-grid"

/** The shop: every product, or one category when `category` is given. */
export default async function StoreTemplate({
  countryCode,
  category,
}: {
  countryCode: string
  category?: HttpTypes.StoreProductCategory
}) {
  const { categories, products } = await listCatalogue(countryCode)
  const shown = category
    ? products.filter((p) => p.categories?.some((c) => c.id === category.id))
    : products

  return (
    <div
      className="content-container py-12 small:py-16"
      data-testid="category-container"
    >
      <p className="eyebrow">From our grill to your table</p>
      <h1 className="section-title mb-2" data-testid="store-page-title">
        {category?.name ?? "Shop all products"}
      </h1>
      <p className="mb-6 text-ui-fg-subtle">
        {category?.description ||
          "Explore the flavours you love, ready to enjoy at home."}
      </p>
      <CategoryTabs categories={categories} activeHandle={category?.handle} />
      <DispatchNote />
      {shown.length ? (
        <ProductGrid products={shown} />
      ) : (
        <p className="text-ui-fg-subtle">Nothing here yet. Check back soon.</p>
      )}
    </div>
  )
}
