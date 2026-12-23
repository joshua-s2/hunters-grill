import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendOrderDispatchedWorkflow } from "../workflows/emails/send-order-dispatched"

/** Emails the customer when an order is marked as shipped in the admin. */
export default async function shipmentCreatedSendDispatched({
  event: { data },
  container,
}: SubscriberArgs<{ id: string; no_notification?: boolean }>) {
  // Ticking "Send notification" off in the admin's shipment form sets this.
  if (data.no_notification) {
    return
  }
  await sendOrderDispatchedWorkflow(container).run({
    input: { fulfillment_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "shipment.created",
}
