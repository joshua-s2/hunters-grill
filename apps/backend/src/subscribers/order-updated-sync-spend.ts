import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { syncSpendWorkflow } from "../workflows/spend/sync-spend"

/** Keeps a customer's yearly spend right when an order is placed or cancelled. */
export default async function orderUpdatedSyncSpend({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await syncSpendWorkflow(container).run({ input: { order_ids: [data.id] } })
}

export const config: SubscriberConfig = {
  // Pay by Bank is already charged when the order is placed.
  event: ["order.placed", "order.canceled"],
}
