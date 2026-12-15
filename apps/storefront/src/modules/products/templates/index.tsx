import { Suspense } from "react"

import { HttpTypes } from "@medusajs/types"
import VariantImageGallery from "@modules/products/components/image-gallery/variant-image-gallery"
import ProductActions from "@modules/products/components/product-actions"
import ProductDetails from "@modules/products/components/product-details"
import RelatedProducts from "@modules/products/components/related-products"
import ProductInfo from "@modules/products/templates/product-info"
import SkeletonRelatedProducts from "@modules/skeletons/templates/skeleton-related-products"

type ProductTemplateProps = {
  product: HttpTypes.StoreProduct
  region: HttpTypes.StoreRegion
  countryCode: string
}

const ProductTemplate = ({
  product,
  region,
  countryCode,
}: ProductTemplateProps) => (
  <>
    <div
      className="content-container grid gap-8 py-8 small:grid-cols-2 small:gap-14 small:py-14"
      data-testid="product-container"
    >
      <VariantImageGallery product={product} />
      <div className="flex flex-col gap-y-7 self-start small:sticky small:top-28">
        <ProductInfo product={product} />
        <ProductActions product={product} />
        <ProductDetails product={product} region={region} />
      </div>
    </div>
    <div
      className="content-container mb-20 mt-8"
      data-testid="related-products-container"
    >
      <Suspense fallback={<SkeletonRelatedProducts />}>
        <RelatedProducts product={product} countryCode={countryCode} />
      </Suspense>
    </div>
  </>
)

export default ProductTemplate
