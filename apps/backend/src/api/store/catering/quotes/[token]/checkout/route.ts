import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { startCateringDepositWorkflow } from "../../../../../../workflows/catering/start-deposit"

export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const { result } = await startCateringDepositWorkflow(req.scope).run({
    input: { token: req.params.token },
  })
  res.json(result)
}
