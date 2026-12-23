import { defineLink } from "@medusajs/framework/utils"
import ProductModule from "@medusajs/medusa/product"
import AllergensModule from "../modules/allergens"

// Read-only: the allergen row stores product_id itself, so there is no link
// table to keep in step. Query reads it as fields: ["product_allergens.*"].
export default defineLink(
  { linkable: ProductModule.linkable.product, field: "id" },
  { ...AllergensModule.linkable.productAllergens.id, primaryKey: "product_id" },
  { readOnly: true }
)
