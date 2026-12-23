import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ALLERGENS_MODULE } from "../../../../../modules/allergens"
import AllergensModuleService from "../../../../../modules/allergens/service"
import { saveProductAllergensWorkflow } from "../../../../../workflows/allergens/save-product-allergens"
import { PostAdminProductAllergensType } from "./validators"

/** The product's allergen information, or null when none is published. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: AllergensModuleService = req.scope.resolve(ALLERGENS_MODULE)
  const [allergens] = await service.listProductAllergens({ product_id: req.params.id })
  res.json({ allergens: allergens ?? null })
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostAdminProductAllergensType>,
  res: MedusaResponse
) {
  const { result } = await saveProductAllergensWorkflow(req.scope).run({
    input: { ...req.validatedBody, product_id: req.params.id },
  })
  res.json({ allergens: result })
}
