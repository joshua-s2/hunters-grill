import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import {
  depositProblem,
  enquiryBalanceDueOn,
  eventTypeLabel,
  refundableUntil,
  ukToday,
} from "../../../../../lib/catering"
import { CATERING_MODULE } from "../../../../../modules/catering"
import type CateringModuleService from "../../../../../modules/catering/service"

/** The quote behind the link in the customer's email. No contact details. */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const service: CateringModuleService = req.scope.resolve(CATERING_MODULE)
  const enquiry = await service.retrieveByToken(req.params.token)
  const today = ukToday()

  res.json({
    quote: {
      display_id: enquiry.display_id,
      status: enquiry.status,
      event_type: eventTypeLabel(enquiry.event_type),
      event_date: enquiry.event_date,
      guests: enquiry.guests,
      location: enquiry.location,
      message: enquiry.quote_message,
      total: (enquiry.quote_pence ?? 0) / 100,
      deposit: (enquiry.deposit_paid_pence ?? enquiry.deposit_pence ?? 0) / 100,
      deposit_paid: !!enquiry.deposit_paid_at,
      /** YYYY-MM-DD, or null when the rest is due straight away. */
      balance_due_on: enquiryBalanceDueOn(enquiry),
      refundable_until: refundableUntil(enquiry.event_date, enquiry.refund_days ?? 0, today),
      /** Why the deposit can't be paid, or null when it can. */
      problem: depositProblem(enquiry, today),
    },
  })
}
