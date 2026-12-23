import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendNewOrderAlertWorkflow } from "../workflows/alerts/send-new-order-alert"
import { bookDispatchWorkflow } from "../workflows/shop-rules/book-dispatch"

/** Pings the staff's phones when an order comes in. */
export default async function orderPlacedAlertStaff({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  // The alert states the dispatch day. Booking is safe to run twice: this
  // returns the booking if another order.placed subscriber made it first.
  await bookDispatchWorkflow(container).run({ input: { order_id: data.id } })
  await sendNewOrderAlertWorkflow(container).run({
    input: { order_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
