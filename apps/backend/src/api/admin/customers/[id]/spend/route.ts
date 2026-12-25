import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { SPEND_MODULE } from "../../../../../modules/spend"
import type SpendModuleService from "../../../../../modules/spend/service"

/** What one customer spent, newest year first. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: SpendModuleService = req.scope.resolve(SPEND_MODULE)
  const years = await service.listCustomerYearSpends(
    { customer_id: req.params.id },
    { select: ["year", "spent_pence", "order_count"], order: { year: "DESC" } }
  )
  res.json({ years })
}
