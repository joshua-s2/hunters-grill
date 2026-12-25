import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CATERING_MODULE } from "../../../../modules/catering"
import type CateringModuleService from "../../../../modules/catering/service"
import { updateCateringSettingsWorkflow } from "../../../../workflows/catering/update-settings"
import type { PostAdminCateringSettingsType } from "../validators"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: CateringModuleService = req.scope.resolve(CATERING_MODULE)
  res.json({ settings: await service.getSettings() })
}

export async function POST(
  req: AuthenticatedMedusaRequest<PostAdminCateringSettingsType>,
  res: MedusaResponse
) {
  const { result } = await updateCateringSettingsWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.json({ settings: result })
}
