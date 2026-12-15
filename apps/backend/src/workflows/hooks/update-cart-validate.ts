import { MedusaError } from "@medusajs/framework/utils"
import { updateCartWorkflow } from "@medusajs/medusa/core-flows"
import { isPostcodeExcluded } from "../../lib/checkout-rules"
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
  const country = address.country_code?.toLowerCase() ?? "gb"
  if (country !== "gb" || isPostcodeExcluded(address.postal_code, rules.excluded_postcodes)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `Sorry, we can't deliver to ${address.postal_code.toUpperCase()}. We deliver frozen food to mainland Great Britain only.`
    )
  }
})
