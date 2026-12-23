import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { Modules } from "@medusajs/framework/utils"
import { EMAIL_TEMPLATE_LABELS } from "../../../../../modules/email/templates"

/** The emails sent to the customer about this order, newest first. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const notifications = req.scope.resolve(Modules.NOTIFICATION)
  const sent = await notifications.listNotifications(
    { resource_id: req.params.id, channel: "email" },
    {
      select: [
        "id",
        "to",
        "template",
        "status",
        "trigger_type",
        "original_notification_id",
        "created_at",
      ],
      order: { created_at: "DESC" },
      take: 50,
    }
  )

  res.json({
    emails: sent.map((email) => ({
      id: email.id,
      to: email.to,
      template: email.template,
      label: EMAIL_TEMPLATE_LABELS[email.template ?? ""] ?? email.template,
      status: email.status,
      resent: !!email.original_notification_id,
      created_at: email.created_at,
    })),
  })
}
