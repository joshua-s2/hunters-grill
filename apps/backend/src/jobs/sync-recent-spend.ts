import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { syncSpendWorkflow } from "../workflows/spend/sync-spend"

const BATCH = 200
const DAYS = 3

/**
 * Checks the yearly totals behind recently changed orders each night, in case
 * an event was lost, for example while the server was restarting.
 */
export default async function syncRecentSpend(container: MedusaContainer) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const since = new Date(Date.now() - DAYS * 24 * 60 * 60 * 1000)

  for (let skip = 0; ; skip += BATCH) {
    const { data: orders } = await query.graph({
      entity: "order",
      fields: ["id"],
      filters: { updated_at: { $gte: since } },
      pagination: { take: BATCH, skip, order: { id: "ASC" } },
    })
    if (orders.length) {
      await syncSpendWorkflow(container).run({
        input: { order_ids: orders.map(({ id }) => id) },
      })
    }
    if (orders.length < BATCH) {
      return
    }
  }
}

export const config = {
  name: "sync-recent-spend",
  schedule: "0 3 * * *",
}
