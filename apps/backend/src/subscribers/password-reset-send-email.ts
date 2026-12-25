import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { sendPasswordResetWorkflow } from "../workflows/emails/send-password-reset"

/**
 * Sends the reset link when a customer has forgotten their password. Medusa
 * only emits this for emails that have a login. Admin users share the event
 * but are skipped: the link goes to the shop, not the admin.
 */
export default async function passwordResetSendEmail({
  event: { data },
  container,
}: SubscriberArgs<{ entity_id: string; actor_type: string; token: string }>) {
  if (data.actor_type !== "customer") {
    return
  }
  await sendPasswordResetWorkflow(container).run({
    input: { email: data.entity_id, token: data.token },
  })
}

export const config: SubscriberConfig = {
  event: "auth.password_reset",
}
