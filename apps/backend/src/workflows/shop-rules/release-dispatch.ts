import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { SHOP_RULES_MODULE } from "../../modules/shop-rules"
import ShopRulesModuleService from "../../modules/shop-rules/service"

export const releaseDispatchStepId = "release-dispatch"

/**
 * Frees a cancelled order's place on its dispatch day, so the day's order
 * limit counts only orders that are really going out.
 */
const releaseDispatchStep = createStep(
  releaseDispatchStepId,
  async ({ order_id }: { order_id: string }, { container }) => {
    const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
    const bookings = await service.listDispatchBookings({ order_id })
    const ids = bookings.map((booking) => booking.id)
    if (ids.length) {
      await service.softDeleteDispatchBookings(ids)
    }
    return new StepResponse(ids, ids)
  },
  async (ids, { container }) => {
    if (!ids?.length) {
      return
    }
    const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
    await service.restoreDispatchBookings(ids)
  }
)

export const releaseDispatchWorkflowId = "release-dispatch"

export const releaseDispatchWorkflow = createWorkflow(
  releaseDispatchWorkflowId,
  (input: { order_id: string }) => {
    const released = releaseDispatchStep(input)
    return new WorkflowResponse(released)
  }
)
