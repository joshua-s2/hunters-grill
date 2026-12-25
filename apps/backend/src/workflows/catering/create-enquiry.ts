import { randomBytes } from "node:crypto"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { emitEventStep } from "@medusajs/medusa/core-flows"
import { CATERING_EVENTS } from "../../lib/catering"
import { CATERING_MODULE } from "../../modules/catering"
import type CateringModuleService from "../../modules/catering/service"

export type CreateCateringEnquiryInput = {
  name: string
  email: string
  phone?: string | null
  event_type: string
  event_date: string
  guests: number
  location: string
  message?: string | null
}

const createEnquiryStep = createStep(
  "create-enquiry",
  async (input: CreateCateringEnquiryInput, { container }) => {
    const service: CateringModuleService = container.resolve(CATERING_MODULE)
    const enquiry = await service.createCateringEnquiries({
      ...input,
      phone: input.phone || null,
      message: input.message || null,
      access_token: randomBytes(24).toString("hex"),
    })
    return new StepResponse({ id: enquiry.id, display_id: enquiry.display_id }, enquiry.id)
  },
  async (id, { container }) => {
    if (id) {
      const service: CateringModuleService = container.resolve(CATERING_MODULE)
      await service.deleteCateringEnquiries(id)
    }
  }
)

/** Saves an enquiry from the shop and lets the staff know. */
export const createCateringEnquiryWorkflow = createWorkflow(
  "create-catering-enquiry",
  (input: CreateCateringEnquiryInput) => {
    const enquiry = createEnquiryStep(input)
    emitEventStep({
      eventName: CATERING_EVENTS.ENQUIRY_CREATED,
      data: transform({ enquiry }, ({ enquiry }) => ({ id: enquiry.id })),
    })
    return new WorkflowResponse(enquiry)
  }
)
