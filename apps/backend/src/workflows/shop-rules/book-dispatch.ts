import { ContainerRegistrationKeys, MedusaError, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { createRemoteLinkStep, useQueryGraphStep } from "@medusajs/medusa/core-flows"
import { candidateDispatchDates, pickDispatchDate } from "../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../modules/shop-rules"
import ShopRulesModuleService from "../../modules/shop-rules/service"

type BookDispatchStepInput = {
  order_id: string
  placed_at: string | Date
}

export const bookDispatchStepId = "book-dispatch"

/**
 * Gives a paid order its dispatch day: the first eligible day under the daily
 * cap. Runs under a lock so concurrent orders cannot overfill a day.
 * An already-paid order is never refused: if every day in the horizon is full
 * it takes the last eligible day and logs a warning for the owner to review.
 */
const bookDispatchStep = createStep(
  bookDispatchStepId,
  async ({ order_id, placed_at }: BookDispatchStepInput, { container }) => {
    const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
    const locking = container.resolve(Modules.LOCKING)
    const logger = container.resolve(ContainerRegistrationKeys.LOGGER)

    const result = await locking.execute("shop_rules:dispatch_booking", async () => {
      const [existing] = await service.listDispatchBookings({ order_id })
      if (existing) {
        return { booking: existing, created: false }
      }

      const rules = await service.getRules()
      const candidates = candidateDispatchDates(new Date(placed_at), rules)
      const counts = await service.countBookingsByDate(candidates)
      let dispatchDate = pickDispatchDate(candidates, counts, rules.daily_order_cap)

      if (!dispatchDate) {
        dispatchDate = candidates.at(-1) ?? null
        logger.warn(
          `Order ${order_id}: every dispatch day in the next ${rules.booking_horizon_days} days is full; booked on ${dispatchDate}. Review capacity.`
        )
      }
      if (!dispatchDate) {
        throw new MedusaError(
          MedusaError.Types.NOT_ALLOWED,
          `Order ${order_id}: no dispatch day available. Check dispatch days and closed dates.`
        )
      }

      const booking = await service.createDispatchBookings({
        order_id,
        dispatch_date: dispatchDate,
      })
      return { booking, created: true }
    })

    return new StepResponse(result, result.created ? result.booking.id : undefined)
  },
  async (bookingId, { container }) => {
    if (!bookingId) {
      return
    }
    const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
    await service.deleteDispatchBookings(bookingId)
  }
)

export const bookDispatchWorkflowId = "book-dispatch"

export const bookDispatchWorkflow = createWorkflow(
  bookDispatchWorkflowId,
  (input: { order_id: string }) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: ["id", "created_at"],
      filters: { id: input.order_id },
      options: { throwIfKeyNotFound: true },
    })

    const stepInput = transform({ orders }, ({ orders }) => ({
      order_id: orders[0].id,
      placed_at: orders[0].created_at as string | Date,
    }))

    const result = bookDispatchStep(stepInput)

    const links = transform({ result }, ({ result }) =>
      result.created
        ? [
            {
              [Modules.ORDER]: { order_id: result.booking.order_id },
              [SHOP_RULES_MODULE]: { dispatch_booking_id: result.booking.id },
            },
          ]
        : []
    )
    createRemoteLinkStep(links)

    return new WorkflowResponse(result.booking)
  }
)
