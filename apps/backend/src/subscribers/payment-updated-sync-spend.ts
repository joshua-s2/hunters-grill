import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { syncSpendWorkflow } from "../workflows/spend/sync-spend"

/** Keeps a customer's yearly spend right when money is taken or refunded. */
export default async function paymentUpdatedSyncSpend({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [payment],
  } = await query.graph({
    entity: "payment",
    fields: ["payment_collection.order.id"],
    filters: { id: data.id },
  })
  const orderId = payment?.payment_collection?.order?.id
  if (orderId) {
    await syncSpendWorkflow(container).run({ input: { order_ids: [orderId] } })
  }
}

export const config: SubscriberConfig = {
  event: ["payment.captured", "payment.refunded"],
}
