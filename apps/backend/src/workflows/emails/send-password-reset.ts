import { createHash } from "node:crypto"
import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { sendNotificationsStep } from "@medusajs/medusa/core-flows"
import { EMAIL_TEMPLATES } from "../../modules/email/templates"

export const sendPasswordResetWorkflowId = "send-password-reset"

/** Emails a customer the link to choose a new password. */
export const sendPasswordResetWorkflow = createWorkflow(
  sendPasswordResetWorkflowId,
  (input: { email: string; token: string }) => {
    const notifications = transform({ input }, ({ input }) => [
      {
        to: input.email,
        channel: "email",
        template: EMAIL_TEMPLATES.PASSWORD_RESET,
        data: { token: input.token },
        trigger_type: "auth.password_reset",
        // One email per request, even if the event is delivered twice.
        idempotency_key: `${EMAIL_TEMPLATES.PASSWORD_RESET}:${createHash("sha256").update(input.token).digest("hex")}`,
      },
    ])

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
