import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOrderCancelledWorkflow } from "../workflows/emails/send-order-cancelled"

/** Tells the customer their order was cancelled, and about any refund. */
export default async function orderCanceledSendEmail({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await sendOrderCancelledWorkflow(container).run({
    input: { order_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "order.canceled",
}
