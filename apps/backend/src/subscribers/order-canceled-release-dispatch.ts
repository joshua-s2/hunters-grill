import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { releaseDispatchWorkflow } from "../workflows/shop-rules/release-dispatch"

/** A cancelled order no longer takes up a place on its dispatch day. */
export default async function orderCanceledReleaseDispatch({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await releaseDispatchWorkflow(container).run({
    input: { order_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "order.canceled",
}
