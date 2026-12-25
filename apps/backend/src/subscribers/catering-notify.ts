import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { CATERING_EVENTS } from "../lib/catering"
import { notifyCateringWorkflow } from "../workflows/catering/notify"

/** Emails the customer and alerts the staff as a catering enquiry moves on. */
export default async function cateringNotify({
  event: { name, data },
  container,
}: SubscriberArgs<{ id: string }>) {
  await notifyCateringWorkflow(container).run({
    input: {
      id: data.id,
      event: name as (typeof CATERING_EVENTS)[keyof typeof CATERING_EVENTS],
    },
  })
}

export const config: SubscriberConfig = {
  event: Object.values(CATERING_EVENTS),
}
