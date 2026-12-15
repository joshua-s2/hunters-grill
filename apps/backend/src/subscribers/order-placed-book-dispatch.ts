import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { bookDispatchWorkflow } from "../workflows/shop-rules/book-dispatch"

/** Every paid order gets its dispatch day as soon as it is placed. */
export default async function orderPlacedBookDispatch({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await bookDispatchWorkflow(container).run({
    input: { order_id: data.id },
  })
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
