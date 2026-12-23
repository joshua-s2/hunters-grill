import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOrderConfirmationWorkflow } from "../workflows/emails/send-order-confirmation"
import { bookDispatchWorkflow } from "../workflows/shop-rules/book-dispatch"

/** Emails the customer as soon as the order is placed. */
export default async function orderPlacedSendConfirmation({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  // The confirmation states the dispatch day. Booking is safe to run twice: if
  // the other order.placed subscriber got there first, this returns its booking.
  await bookDispatchWorkflow(container).run({ input: { order_id: data.id } })
  await sendOrderConfirmationWorkflow(container).run({
    input: { order_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
