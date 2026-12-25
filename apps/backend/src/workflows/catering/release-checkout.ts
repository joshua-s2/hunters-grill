import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

type Input = { enquiry_id: string; session_id: string }

const releaseCheckoutStep = createStep(
  "release-checkout",
  async (input: Input, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.retrieveCateringEnquiry(input.enquiry_id)
    if (
      enquiry.status !== "deposit_paid" &&
      enquiry.stripe_session_id === input.session_id
    ) {
      await service.updateCateringEnquiries({ id: enquiry.id, stripe_session_id: null })
    }
    return new StepResponse(undefined)
  }
)

/** A bank payment can fail after Stripe's page is finished with. Lets the customer try again. */
export const releaseCateringCheckoutWorkflow = createWorkflow(
  "release-catering-checkout",
  (input: Input) => new WorkflowResponse(releaseCheckoutStep(input))
)
