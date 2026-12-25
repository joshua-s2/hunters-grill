import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { CATERING_MODULE } from "../../../../modules/catering"
import type CateringModuleService from "../../../../modules/catering/service"
import type { GetAdminCateringEnquiriesType } from "../validators"

/** Newest first. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { status, limit, offset } = req.validatedQuery as GetAdminCateringEnquiriesType
  const service: CateringModuleService = req.scope.resolve(CATERING_MODULE)
  const [enquiries, count] = await service.listAndCountCateringEnquiries(
    status ? { status } : {},
    {
      select: [
        "id",
        "display_id",
        "status",
        "name",
        "event_type",
        "event_date",
        "guests",
        "quote_pence",
        "created_at",
      ],
      order: { created_at: "DESC" },
      take: limit,
      skip: offset,
    }
  )
  res.json({ enquiries, count, limit, offset })
}
