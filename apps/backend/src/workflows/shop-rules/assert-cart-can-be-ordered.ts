import type { MedusaContainer } from "@medusajs/framework/types"
import { MedusaError } from "@medusajs/framework/utils"
import {
  candidateDispatchDates,
  formatGbp,
  isPostcodeExcluded,
  itemValueAfterDiscounts,
  pickDispatchDate,
} from "../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../modules/shop-rules"
import ShopRulesModuleService from "../../modules/shop-rules/service"

type OrderableCart = {
  item_total?: unknown
  shipping_address?: {
    postal_code?: string | null
    country_code?: string | null
  } | null
}

/**
 * Throws, with a message written for the customer, when a cart breaks the
 * shop's rules: minimum order, delivery postcode, or no free dispatch day.
 *
 * Used twice: by the storefront just before the card is authorised, and again
 * when the order is created, which is the check that can't be skipped.
 */
export async function assertCartCanBeOrdered(
  cart: OrderableCart,
  container: MedusaContainer
): Promise<void> {
  const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
  const rules = await service.getRules()

  const value = itemValueAfterDiscounts(cart)
  if (value < rules.min_order_amount) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `The minimum order is ${formatGbp(rules.min_order_amount)} of food, after discounts and before delivery. Your basket comes to ${formatGbp(value)}.`
    )
  }

  const address = cart.shipping_address
  if (!address?.postal_code) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, "Please add a delivery postcode.")
  }
  if (
    address.country_code?.toLowerCase() !== "gb" ||
    isPostcodeExcluded(address.postal_code, rules.excluded_postcodes)
  ) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      `Sorry, we can't deliver to ${address.postal_code.toUpperCase()}. We deliver frozen food to mainland Great Britain only.`
    )
  }

  const candidates = candidateDispatchDates(new Date(), rules)
  const counts = await service.countBookingsByDate(candidates)
  if (!pickDispatchDate(candidates, counts, rules.daily_order_cap)) {
    throw new MedusaError(
      MedusaError.Types.NOT_ALLOWED,
      "We're fully booked for the next few weeks. Please contact us on WhatsApp and we'll do our best to help."
    )
  }
}
