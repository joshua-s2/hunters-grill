import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { depositProblem, ukToday } from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

const openCheckoutStep = createStep(
  "open-checkout",
  async (input: { token: string }, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.retrieveByToken(input.token)
    const problem = depositProblem(enquiry, ukToday())
    if (problem) {
      throw new MedusaError(MedusaError.Types.NOT_ALLOWED, problem)
    }

    const session = await service.openCheckout(enquiry)
    if (session.id !== enquiry.stripe_session_id) {
      await service.updateCateringEnquiries({
        id: enquiry.id,
        stripe_session_id: session.id,
      })
    }
    return new StepResponse({ url: session.url })
  }
)

/** Gives the customer the Stripe page to pay their deposit on. */
export const startCateringDepositWorkflow = createWorkflow(
  "start-catering-deposit",
  (input: { token: string }) => new WorkflowResponse(openCheckoutStep(input))
)
