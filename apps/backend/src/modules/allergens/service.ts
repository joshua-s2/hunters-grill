import { MedusaService } from "@medusajs/framework/utils"
import ProductAllergens from "./models/product-allergens"

class AllergensModuleService extends MedusaService({
  ProductAllergens,
}) {}

export default AllergensModuleService
