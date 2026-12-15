import { getPackSizes } from "@lib/util/pack-size"
import { HttpTypes } from "@medusajs/types"
import LocalizedClientLink from "@modules/common/components/localized-client-link"

const ProductInfo = ({ product }: { product: HttpTypes.StoreProduct }) => {
  const category = product.categories?.[0]
  const packSizes = getPackSizes(product)

  return (
    <div id="product-info">
      {category && (
        <LocalizedClientLink
          href={`/categories/${category.handle}`}
          className="eyebrow inline-block hover:text-brand-light"
        >
          {category.name}
        </LocalizedClientLink>
      )}
      <h1
        className="font-display text-[clamp(30px,4vw,44px)] leading-tight"
        data-testid="product-title"
      >
        {product.title}
      </h1>
      {packSizes && (
        <p className="mt-2 font-semibold text-ui-fg-subtle">{packSizes}</p>
      )}
      {product.description && (
        <p
          className="mt-4 whitespace-pre-line text-ui-fg-subtle"
          data-testid="product-description"
        >
          {product.description}
        </p>
      )}
    </div>
  )
}

export default ProductInfo
