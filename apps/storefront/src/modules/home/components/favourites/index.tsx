import { getProductPrice } from "@lib/util/get-product-price"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import DeliveryFacts from "@modules/home/components/delivery-facts"
import { PARTY_CATEGORY } from "@modules/home/components/party-band"
import CategoryTabs from "@modules/store/components/category-tabs"
import DispatchNote from "@modules/store/components/dispatch-note"
import ProductGrid from "@modules/store/components/product-grid"

const SHOWN = 8

// Platters have their own section further down the page, and "price on
// request" products can't be bought online yet.
const isFavourite = (product: HttpTypes.StoreProduct) =>
  !!getProductPrice({ product }).cheapestPrice &&
  !product.categories?.some((c) => c.handle === PARTY_CATEGORY)

const Favourites = ({
  categories,
  products,
  region,
}: {
  categories: HttpTypes.StoreProductCategory[]
  products: HttpTypes.StoreProduct[]
  region: HttpTypes.StoreRegion
}) => (
  <section id="shop" className="content-container py-16">
    <p className="eyebrow">From our grill to your table</p>
    <h2 className="section-title mb-2 uppercase">Shop our favourites</h2>
    <p className="mb-6 text-ui-fg-subtle">
      Explore the flavours you love, ready to enjoy at home.
    </p>
    <CategoryTabs categories={categories} />
    <DispatchNote />
    <ProductGrid products={products.filter(isFavourite).slice(0, SHOWN)} />
    {products.length > SHOWN && (
      <div className="mt-8 text-center">
        <LocalizedClientLink href="/store" className="btn-outline">
          View all {products.length} products
        </LocalizedClientLink>
      </div>
    )}
    <DeliveryFacts region={region} />
  </section>
)

export default Favourites
