import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOrderRefundedWorkflow } from "../workflows/emails/send-order-refunded"

/** Tells the customer about a refund made from an order in the admin. */
export default async function paymentRefundedSendEmail({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await sendOrderRefundedWorkflow(container).run({
    input: { payment_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "payment.refunded",
}
