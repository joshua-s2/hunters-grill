import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import type { CateringStatus } from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

type Input = { id: string; action: "close" | "reopen" }

const setStatusStep = createStep(
  "set-status",
  async (input: Input, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.retrieveCateringEnquiry(input.id)

    let status: CateringStatus = "closed"
    if (input.action === "close") {
      if (enquiry.status !== "deposit_paid") {
        await service.cancelCheckout(enquiry.stripe_session_id)
      }
    } else {
      if (enquiry.status !== "closed") {
        throw new MedusaError(MedusaError.Types.NOT_ALLOWED, "This enquiry is already open.")
      }
      status = enquiry.deposit_paid_at
        ? "deposit_paid"
        : enquiry.quoted_at
          ? "quoted"
          : "new"
    }

    await service.updateCateringEnquiries({ id: enquiry.id, status })
    return new StepResponse({ id: enquiry.id, status }, { id: enquiry.id, status: enquiry.status })
  },
  async (previous, { container }) => {
    if (previous) {
      const service: CateringModuleService = container.resolve(CATERING_MODULE)
      await service.updateCateringEnquiries(previous)
    }
  }
)

/** Closes an enquiry, or opens it again where it left off. Never moves money. */
export const setCateringStatusWorkflow = createWorkflow(
  "set-catering-status",
  (input: Input) => new WorkflowResponse(setStatusStep(input))
)
