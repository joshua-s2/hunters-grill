import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { candidateDispatchDates, pickDispatchDate } from "../../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../../modules/shop-rules"
import ShopRulesModuleService from "../../../modules/shop-rules/service"
import { updateShopRulesWorkflow } from "../../../workflows/shop-rules/update-shop-rules"
import { PostAdminShopRulesType } from "./validators"

const UPCOMING_DAYS = 10

/**
 * The rules, plus the next dispatch days with how many orders each already
 * has, so the owner can see when a day is filling up.
 */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: ShopRulesModuleService = req.scope.resolve(SHOP_RULES_MODULE)
  const rules = await service.getRules()
  const candidates = candidateDispatchDates(new Date(), rules).slice(0, UPCOMING_DAYS)
  const counts = await service.countBookingsByDate(candidates)

  res.json({
    shop_rules: rules,
    next_dispatch_date: pickDispatchDate(candidates, counts, rules.daily_order_cap),
    upcoming_dispatch_days: candidates.map((date) => ({
      date,
      booked: counts[date] ?? 0,
    })),
  })
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostAdminShopRulesType>,
  res: MedusaResponse
) {
  const { result } = await updateShopRulesWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.json({ shop_rules: result })
}
