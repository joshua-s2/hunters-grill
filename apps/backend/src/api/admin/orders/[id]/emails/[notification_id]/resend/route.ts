import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { resendOrderEmailWorkflow } from "../../../../../../../workflows/emails/resend-order-email"

/** Sends one of the order's emails again. */
export async function POST(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { result } = await resendOrderEmailWorkflow(req.scope).run({
    input: {
      order_id: req.params.id,
      notification_id: req.params.notification_id,
    },
  })

  const [email] = result
  res.json({ email: { id: email?.id, to: email?.to, status: email?.status } })
}
