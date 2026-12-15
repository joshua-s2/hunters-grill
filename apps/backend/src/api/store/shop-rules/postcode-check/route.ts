import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { deliveryProblem, normalizePostcode } from "../../../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../../../modules/shop-rules"
import ShopRulesModuleService from "../../../../modules/shop-rules/service"
import { GetStorePostcodeCheckType } from "./validators"

/** Lets the storefront tell a customer early whether we deliver to them. */
export async function GET(
  req: MedusaRequest<unknown, GetStorePostcodeCheckType>,
  res: MedusaResponse
) {
  const { postcode } = req.validatedQuery as GetStorePostcodeCheckType
  const service: ShopRulesModuleService = req.scope.resolve(SHOP_RULES_MODULE)
  const rules = await service.getRules()

  const reason = deliveryProblem({ postal_code: postcode }, rules.excluded_postcodes, {
    allowPartial: true,
  })
  res.json({
    postcode: normalizePostcode(postcode),
    deliverable: !reason,
    reason,
  })
}
