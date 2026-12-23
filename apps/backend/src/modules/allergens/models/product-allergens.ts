import { model } from "@medusajs/framework/utils"

/**
 * A product's allergen and ingredient information. One row per product; no
 * row means it hasn't been published yet, which the storefront says plainly
 * instead of implying the product is allergen-free.
 */
const ProductAllergens = model
  .define("product_allergens", {
    id: model.id({ prefix: "palg" }).primaryKey(),
    product_id: model.text(),
    /** Keys from src/lib/allergens.ts */
    contains: model.json(),
    cereal_types: model.text().nullable(),
    nut_types: model.text().nullable(),
    may_contain: model.json(),
    ingredients: model.text().nullable(),
  })
  .indexes([{ on: ["product_id"], unique: true }])

export default ProductAllergens
