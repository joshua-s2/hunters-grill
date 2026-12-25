import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { sendCateringQuoteWorkflow } from "../../../../../../workflows/catering/send-quote"
import type { PostAdminCateringQuoteType } from "../../../validators"

export async function POST(
  req: AuthenticatedMedusaRequest<PostAdminCateringQuoteType>,
  res: MedusaResponse
) {
  const { result } = await sendCateringQuoteWorkflow(req.scope).run({
    input: { id: req.params.id, ...req.validatedBody },
  })
  res.json(result)
}
