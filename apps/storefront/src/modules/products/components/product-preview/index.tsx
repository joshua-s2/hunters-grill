import { getProductPrice } from "@lib/util/get-product-price"
import { isVariantInStock } from "@lib/util/inventory"
import { getPackSizes } from "@lib/util/pack-size"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import AddToBasket from "../add-to-basket"
import EnquireButton from "../enquire-button"
import Thumbnail from "../thumbnail"
import PreviewPrice from "./price"

const ProductPreview = ({ product }: { product: HttpTypes.StoreProduct }) => {
  const { cheapestPrice } = getProductPrice({ product })
  const href = `/products/${product.handle}`
  const packSizes = getPackSizes(product)
  const category = product.categories?.[0]
  const variants = product.variants ?? []

  const renderAction = () => {
    if (!cheapestPrice) {
      return (
        <EnquireButton productTitle={product.title} className="!px-2 !py-2.5 w-full xsmall:w-auto xsmall:!px-4" />
      )
    }
    if (!variants.some(isVariantInStock)) {
      return (
        <span className="text-sm font-semibold text-ui-fg-muted">Sold out</span>
      )
    }
    if (variants.length > 1) {
      return (
        <LocalizedClientLink href={href} className="btn-gold !px-2 !py-2.5 w-full xsmall:w-auto xsmall:!px-4">
          Choose size
        </LocalizedClientLink>
      )
    }
    return (
      <AddToBasket variantId={variants[0].id} productTitle={product.title} />
    )
  }

  return (
    <article
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-[#f0e8dc] bg-brand-card transition duration-200 hover:-translate-y-1 shadow-[0_1px_2px_rgba(61,26,14,0.04),0_10px_30px_-18px_rgba(61,26,14,0.25)] hover:border-brand-gold/40 hover:shadow-[0_18px_40px_-18px_rgba(198,59,23,0.35)]"
      data-testid="product-wrapper"
    >
      <div className="relative">
        <Thumbnail
          thumbnail={product.thumbnail}
          images={product.images}
          size="full"
          className="!rounded-none"
        />
        {category && (
          <span className="absolute left-2.5 top-2.5 whitespace-nowrap rounded-full bg-brand-gold px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.02em] xsmall:tracking-[0.08em] text-brand-on-gold">
            {category.name}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-3 xsmall:p-4">
        <h3 className="font-display text-[15px] xsmall:text-[17px] leading-tight">
          {/* The whole card opens the product; buttons sit above this layer. */}
          <LocalizedClientLink
            href={href}
            className="after:absolute after:inset-0"
            data-testid="product-title"
          >
            {product.title}
          </LocalizedClientLink>
        </h3>
        {packSizes && (
          <p className="text-sm text-ui-fg-subtle">{packSizes}</p>
        )}
        <div className="mt-auto flex flex-wrap items-center justify-between gap-2 pt-3">
          {cheapestPrice ? (
            <PreviewPrice
              price={cheapestPrice}
              isFrom={variants.length > 1}
            />
          ) : (
            <span className="text-sm font-bold text-brand-gold">
              Price on request
            </span>
          )}
          <div className="relative z-[1] w-full xsmall:w-auto">{renderAction()}</div>
        </div>
      </div>
    </article>
  )
}

export default ProductPreview
