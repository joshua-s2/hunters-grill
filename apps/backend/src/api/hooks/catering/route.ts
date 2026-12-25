import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { CATERING_MODULE } from "../../../modules/catering"
import type CateringModuleService from "../../../modules/catering/service"
import { recordCateringDepositWorkflow } from "../../../workflows/catering/record-deposit"
import { releaseCateringCheckoutWorkflow } from "../../../workflows/catering/release-checkout"

/**
 * Stripe's word that a deposit was paid. Anything thrown after the signature
 * check returns an error, so Stripe sends the event again later.
 */
export async function POST(req: MedusaRequest, res: MedusaResponse) {
  const service: CateringModuleService = req.scope.resolve(CATERING_MODULE)

  let event: Awaited<ReturnType<CateringModuleService["readWebhook"]>>
  try {
    event = await service.readWebhook(
      req.rawBody as string | Buffer,
      String(req.headers["stripe-signature"] ?? "")
    )
  } catch (error) {
    req.scope
      .resolve(ContainerRegistrationKeys.LOGGER)
      .error(`Catering webhook refused: ${(error as Error).message}`)
    res.status(400).json({ message: "Webhook error" })
    return
  }

  switch (event.type) {
    case "checkout.session.completed":
    case "checkout.session.async_payment_succeeded": {
      const session = event.data.object
      const enquiryId = session.metadata?.catering_enquiry_id
      // "completed" also arrives for bank payments that haven't cleared yet.
      if (enquiryId && session.payment_status === "paid") {
        await recordCateringDepositWorkflow(req.scope).run({
          input: {
            enquiry_id: enquiryId,
            session_id: session.id,
            payment_intent_id:
              typeof session.payment_intent === "string"
                ? session.payment_intent
                : (session.payment_intent?.id ?? null),
            amount_pence: session.amount_total ?? 0,
          },
        })
      }
      break
    }
    case "checkout.session.async_payment_failed": {
      const session = event.data.object
      const enquiryId = session.metadata?.catering_enquiry_id
      if (enquiryId) {
        await releaseCateringCheckoutWorkflow(req.scope).run({
          input: { enquiry_id: enquiryId, session_id: session.id },
        })
      }
      break
    }
  }

  res.sendStatus(200)
}
