import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { CATERING_EVENTS, quoteProblem, ukToday } from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

export type SendCateringQuoteInput = {
  id: string
  total_pence: number
  deposit_pence: number
  message?: string | null
}

const saveQuoteStep = createStep(
  "save-quote",
  async (input: SendCateringQuoteInput, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.retrieveCateringEnquiry(input.id)

    const problem =
      enquiry.status === "deposit_paid"
        ? "The deposit is already paid, so the quote can't change."
        : enquiry.event_date < ukToday()
          ? "The date of this event has passed."
          : quoteProblem(input)
    if (problem) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, problem)
    }

    // Otherwise the customer could still pay the old deposit.
    await service.cancelCheckout(enquiry.stripe_session_id)

    const { refund_days, balance_days } = await service.getSettings()
    await service.updateCateringEnquiries({
      id: enquiry.id,
      status: "quoted",
      quote_pence: input.total_pence,
      deposit_pence: input.deposit_pence,
      quote_message: input.message || null,
      refund_days,
      balance_days,
      quoted_at: new Date(),
    })
    return new StepResponse(
      { id: enquiry.id },
      {
        id: enquiry.id,
        status: enquiry.status,
        quote_pence: enquiry.quote_pence,
        deposit_pence: enquiry.deposit_pence,
        quote_message: enquiry.quote_message,
        refund_days: enquiry.refund_days,
        balance_days: enquiry.balance_days,
        quoted_at: enquiry.quoted_at,
      }
    )
  },
  async (previous, { container }) => {
    if (previous) {
      const service: CateringModuleService = container.resolve(CATERING_MODULE)
      await service.updateCateringEnquiries(previous)
    }
  }
)

/** Saves a quote, or a changed one, and emails it to the customer. */
export const sendCateringQuoteWorkflow = createWorkflow(
  "send-catering-quote",
  (input: SendCateringQuoteInput) => {
    const saved = saveQuoteStep(input)
    emitEventStep({
      eventName: CATERING_EVENTS.QUOTE_SENT,
      data: transform({ saved }, ({ saved }) => ({ id: saved.id })),
    })
    return new WorkflowResponse(saved)
  }
)
