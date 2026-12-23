import {
  ContainerRegistrationKeys,
  MedusaError,
  Modules,
} from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { sendNotificationsStep } from "@medusajs/medusa/core-flows"
import { EMAIL_TEMPLATES } from "../../modules/email/templates"

export type ResendOrderEmailInput = {
  order_id: string
  notification_id: string
}

const ORDER_TEMPLATES: string[] = Object.values(EMAIL_TEMPLATES)

/**
 * Loads the email being resent, checks it belongs to the order, and finds
 * the order's current email address.
 */
const loadOrderEmailStep = createStep(
  "load-order-email",
  async (input: ResendOrderEmailInput, { container }) => {
    const notifications = container.resolve(Modules.NOTIFICATION)
    const original = await notifications
      .retrieveNotification(input.notification_id, {
        select: ["id", "template", "data", "resource_id"],
      })
      .catch(() => null)

    if (
      !original ||
      original.resource_id !== input.order_id ||
      !ORDER_TEMPLATES.includes(original.template ?? "")
    ) {
      throw new MedusaError(
        MedusaError.Types.NOT_FOUND,
        "That email doesn't belong to this order."
      )
    }

    const query = container.resolve(ContainerRegistrationKeys.QUERY)
    const {
      data: [order],
    } = await query.graph({
      entity: "order",
      fields: ["id", "email"],
      filters: { id: input.order_id },
    })
    if (!order?.email) {
      throw new MedusaError(
        MedusaError.Types.NOT_ALLOWED,
        "This order has no email address."
      )
    }

    return new StepResponse({
      to: order.email,
      order_id: order.id,
      id: original.id,
      template: original.template!,
      data: original.data ?? {},
    })
  }
)

export const resendOrderEmailWorkflowId = "resend-order-email"

/**
 * Sends an order email again, exactly as it was first written, to the
 * order's current email address (so a corrected address gets it).
 */
export const resendOrderEmailWorkflow = createWorkflow(
  resendOrderEmailWorkflowId,
  (input: ResendOrderEmailInput) => {
    const original = loadOrderEmailStep(input)

    const notifications = transform({ original }, ({ original }) => {
      return [
        {
          to: original.to,
          channel: "email",
          template: original.template,
          data: original.data,
          trigger_type: "admin.resend",
          resource_id: original.order_id,
          resource_type: "order",
          original_notification_id: original.id,
          // Each press of "Resend" is a new email.
          idempotency_key: `resend:${original.id}:${Date.now()}`,
        },
      ]
    })

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
