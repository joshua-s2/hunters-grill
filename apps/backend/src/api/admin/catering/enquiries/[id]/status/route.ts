import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { setCateringStatusWorkflow } from "../../../../../../workflows/catering/set-status"
import type { PostAdminCateringStatusType } from "../../../validators"

export async function POST(
  req: AuthenticatedMedusaRequest<PostAdminCateringStatusType>,
  res: MedusaResponse
) {
  const { result } = await setCateringStatusWorkflow(req.scope).run({
    input: { id: req.params.id, action: req.validatedBody.action },
  })
  res.json(result)
}
