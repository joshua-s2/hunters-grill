import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { candidateDispatchDates, pickDispatchDate } from "../../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../../modules/shop-rules"
import ShopRulesModuleService from "../../../modules/shop-rules/service"

/**
 * Public checkout rules for the storefront: minimum order, dispatch days and
 * the dispatch day an order placed now would get.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service: ShopRulesModuleService = req.scope.resolve(SHOP_RULES_MODULE)
  const rules = await service.getRules()
  const candidates = candidateDispatchDates(new Date(), rules)
  const counts = await service.countBookingsByDate(candidates)

  res.json({
    shop_rules: {
      min_order_amount: rules.min_order_amount,
      delivery_area: "Mainland Great Britain",
      dispatch_weekdays: rules.dispatch_weekdays,
      cutoff_hour: rules.cutoff_hour,
      next_dispatch_date: pickDispatchDate(candidates, counts, rules.daily_order_cap),
    },
  })
}
