import { MedusaError } from "@medusajs/framework/utils"
import { updateCartWorkflow } from "@medusajs/medusa/core-flows"
import { deliveryProblem } from "../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../modules/shop-rules"
import ShopRulesModuleService from "../../modules/shop-rules/service"

/**
 * Early feedback: refuse a delivery address we can't deliver to as soon as the
 * customer enters it, instead of at the final "place order" step.
 */
updateCartWorkflow.hooks.validate(async ({ input }, { container }) => {
  const address = input.shipping_address
  if (!address?.postal_code) {
    return
  }
  const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
  const rules = await service.getRules()
  const problem = deliveryProblem(address, rules.excluded_postcodes)
  if (problem) {
    throw new MedusaError(MedusaError.Types.NOT_ALLOWED, problem)
  }
})
