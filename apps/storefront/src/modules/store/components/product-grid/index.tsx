import { HttpTypes } from "@medusajs/types"
import ProductPreview from "@modules/products/components/product-preview"

const ProductGrid = ({ products }: { products: HttpTypes.StoreProduct[] }) => (
  <ul
    className="grid grid-cols-2 gap-3 xsmall:grid-cols-[repeat(auto-fill,minmax(250px,1fr))] xsmall:gap-5"
    data-testid="products-list"
  >
    {products.map((product) => (
      <li key={product.id}>
        <ProductPreview product={product} />
      </li>
    ))}
  </ul>
)

export default ProductGrid
