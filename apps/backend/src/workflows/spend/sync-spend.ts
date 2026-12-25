import { ContainerRegistrationKeys, Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { type SpendOrder, spendYear, totalSpend, yearRange } from "../../lib/spend"
import { SPEND_MODULE } from "../../modules/spend"
import type SpendModuleService from "../../modules/spend/service"

export type SyncSpendInput = { order_ids: string[] }

type CustomerYear = { customer_id: string; year: number }

/** The totals these orders affect. Guest orders affect none. */
const findTotalsStep = createStep(
  "find-totals",
  async ({ order_ids }: SyncSpendInput, { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["id", "created_at", "customer_id", "customer.has_account"],
      filters: { id: order_ids },
    })

    const totals = new Map<string, CustomerYear>()
    for (const order of orders) {
      if (order.customer_id && order.customer?.has_account) {
        const year = spendYear(order.created_at as string | Date)
        totals.set(`${order.customer_id}:${year}`, { customer_id: order.customer_id, year })
      }
    }
    return new StepResponse([...totals.values()])
  }
)

// Nothing to undo: running it again always gives the right total.
export const updateTotalsStep = createStep(
  "update-totals",
  async (totals: CustomerYear[], { container }) => {
    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const locking = container.resolve(Modules.LOCKING)
    const service: SpendModuleService = container.resolve(SPEND_MODULE)

    for (const { customer_id, year } of totals) {
      // Two events for one customer at once must not save an older total last.
      await locking.execute(`spend:${customer_id}`, async () => {
        const [saved] = await service.listCustomerYearSpends({ customer_id, year }, { take: 1 })
        if (await service.isOptedOut(customer_id)) {
          if (saved) {
            await service.deleteCustomerYearSpends(saved.id)
          }
          return
        }

        const { data: orders } = await query.graph({
          entity: "order",
          fields: ["id", "status", "is_draft_order", "transactions.amount"],
          filters: { customer_id, created_at: yearRange(year) },
        })
        const { data: transfers } = orders.length
          ? await query.graph({
              entity: "order_change",
              fields: ["order_id"],
              filters: {
                order_id: orders.map(({ id }) => id),
                change_type: "transfer",
                status: "confirmed",
              },
            })
          : { data: [] }

        const total = totalSpend(
          orders as SpendOrder[],
          new Set(transfers.map(({ order_id }) => order_id as string))
        )
        if (saved) {
          await service.updateCustomerYearSpends({ id: saved.id, ...total })
        } else if (total.order_count) {
          await service.createCustomerYearSpends({ customer_id, year, ...total })
        }
      })
    }
    return new StepResponse(totals)
  }
)

/** Works out the yearly totals of the customers who placed these orders. */
export const syncSpendWorkflow = createWorkflow("sync-spend", (input: SyncSpendInput) => {
  const totals = findTotalsStep(input)
  return new WorkflowResponse(updateTotalsStep(totals))
})
