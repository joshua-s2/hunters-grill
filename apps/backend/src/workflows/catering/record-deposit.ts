import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  when,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { CATERING_EVENTS, type CateringStatus } from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

export type RecordCateringDepositInput = {
  enquiry_id: string
  session_id: string
  payment_intent_id: string | null
  amount_pence: number
}

type Previous = {
  id: string
  status: CateringStatus
  stripe_session_id: string | null
}
/** What to put back if a later step fails. Null when nothing was changed. */
type Undo = { previous: Previous | null }

const recordDepositStep = createStep(
  "record-deposit",
  async (input: RecordCateringDepositInput, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.retrieveCateringEnquiry(input.enquiry_id)

    if (enquiry.status === "deposit_paid") {
      if (enquiry.stripe_payment_intent_id !== input.payment_intent_id) {
        container
          .resolve(ContainerRegistrationKeys.LOGGER)
          .error(
            `Catering enquiry #${enquiry.display_id} was paid twice. Refund payment ${input.payment_intent_id} in Stripe.`
          )
        return new StepResponse({ id: enquiry.id, paid: false }, { previous: null } as Undo)
      }
      // Stripe sends some webhooks twice. The email and alert go out once each.
      return new StepResponse({ id: enquiry.id, paid: true }, { previous: null } as Undo)
    }

    // Recorded even if the enquiry was closed: the money has been taken.
    await service.updateCateringEnquiries({
      id: enquiry.id,
      status: "deposit_paid",
      stripe_session_id: input.session_id,
      stripe_payment_intent_id: input.payment_intent_id,
      deposit_paid_pence: input.amount_pence,
      deposit_paid_at: new Date(),
    })
    return new StepResponse(
      { id: enquiry.id, paid: true },
      {
        previous: {
          id: enquiry.id,
          status: enquiry.status,
          stripe_session_id: enquiry.stripe_session_id,
        },
      } as Undo
    )
  },
  async (undo, { container }) => {
    if (undo?.previous) {
      const service: CateringModuleService = container.resolve(CATERING_MODULE)
      await service.updateCateringEnquiries({
        ...undo.previous,
        stripe_payment_intent_id: null,
        deposit_paid_pence: null,
        deposit_paid_at: null,
      })
    }
  }
)

/** Marks a deposit as paid. Only ever run from Stripe's signed webhook. */
export const recordCateringDepositWorkflow = createWorkflow(
  "record-catering-deposit",
  (input: RecordCateringDepositInput) => {
    const result = recordDepositStep(input)
    when({ result }, ({ result }) => result.paid).then(() => {
      emitEventStep({
        eventName: CATERING_EVENTS.DEPOSIT_PAID,
        data: transform({ result }, ({ result }) => ({ id: result.id })),
      })
    })
    return new WorkflowResponse(result)
  }
)
