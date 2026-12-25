import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { spendYear } from "../../lib/spend"
import { SPEND_MODULE } from "../../modules/spend"
import type SpendModuleService from "../../modules/spend/service"
import { updateTotalsStep } from "./sync-spend"

export type SetSpendTrackingInput = { customer_id: string; tracked: boolean }

const setTracking = async (
  service: SpendModuleService,
  { customer_id, tracked }: SetSpendTrackingInput
) => {
  if (tracked) {
    const optOuts = await service.listSpendOptOuts({ customer_id })
    await service.deleteSpendOptOuts(optOuts.map(({ id }) => id))
  } else if (!(await service.isOptedOut(customer_id))) {
    await service.createSpendOptOuts({ customer_id })
  }
}

const saveTrackingStep = createStep(
  "save-tracking",
  async (input: SetSpendTrackingInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const {
      data: [customer],
    } = await query.graph(
      {
        entity: "customer",
        fields: ["id", "has_account"],
        filters: { id: input.customer_id },
      },
      { throwIfKeyNotFound: true }
    )
    if (!customer.has_account) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "Guest orders are never added up, so there is nothing to switch off."
      )
    }

    const service: SpendModuleService = container.resolve(SPEND_MODULE)
    const previous = {
      customer_id: input.customer_id,
      tracked: !(await service.isOptedOut(input.customer_id)),
    }
    await setTracking(service, input)
    return new StepResponse(input, previous)
  },
  async (previous, { container }) => {
    if (previous) {
      await setTracking(container.resolve(SPEND_MODULE), previous)
    }
  }
)

/** Every year the customer has an order in, so old totals are redone too. */
const findYearsStep = createStep(
  "find-years",
  async ({ customer_id }: SetSpendTrackingInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["created_at"],
      filters: { customer_id },
    })
    const years = new Set(orders.map((order) => spendYear(order.created_at as string | Date)))
    return new StepResponse([...years].map((year) => ({ customer_id, year })))
  }
)

/**
 * Stops adding up what a customer spends and deletes their totals, or starts
 * again and works them out from their orders.
 */
export const setSpendTrackingWorkflow = createWorkflow(
  "set-spend-tracking",
  (input: SetSpendTrackingInput) => {
    const saved = saveTrackingStep(input)
    updateTotalsStep(findYearsStep(saved))
    return new WorkflowResponse(saved)
  }
)
