import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { enquiryBalanceDueOn } from "../../../../../lib/catering"
import { CATERING_MODULE } from "../../../../../modules/catering"
import type CateringModuleService from "../../../../../modules/catering/service"

export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const service: CateringModuleService = req.scope.resolve(CATERING_MODULE)
  const { access_token, ...enquiry } = await service.retrieveCateringEnquiry(req.params.id)
  res.json({
    enquiry: {
      ...enquiry,
      balance_due_on: enquiry.quoted_at ? enquiryBalanceDueOn(enquiry) : null,
      quote_url: enquiry.quoted_at ? await service.quoteUrl(access_token) : null,
    },
    settings: await service.getSettings(),
  })
}
