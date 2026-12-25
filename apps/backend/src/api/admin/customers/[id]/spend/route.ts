import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { SPEND_MODULE } from "../../../../../modules/spend"
import type SpendModuleService from "../../../../../modules/spend/service"
import { setSpendTrackingWorkflow } from "../../../../../workflows/spend/set-tracking"
import type { PostAdminCustomerSpendType } from "./validators"

/** What one customer spent, newest year first. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: SpendModuleService = req.scope.resolve(SPEND_MODULE)
  const years = await service.listCustomerYearSpends(
    { customer_id: req.params.id },
    { select: ["year", "spent_pence", "order_count"], order: { year: "DESC" } }
  )
  res.json({ years, tracked: !(await service.isOptedOut(req.params.id)) })
}

/** Switches the yearly total off, for a customer who asked, or back on. */
export async function POST(
  req: AuthenticatedMedusaRequest<PostAdminCustomerSpendType>,
  res: MedusaResponse
) {
  const { tracked } = req.validatedBody
  await setSpendTrackingWorkflow(req.scope).run({
    input: { customer_id: req.params.id, tracked },
  })
  res.json({ tracked })
}
