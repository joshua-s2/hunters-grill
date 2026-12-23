import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  sendNotificationsStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { EMAIL_TEMPLATES } from "../../modules/email/templates"
import { ORDER_EMAIL_FIELDS, toOrderEmailData } from "./order-email-data"

export const sendOrderConfirmationWorkflowId = "send-order-confirmation"

/**
 * Emails the customer their order confirmation. Sending twice for one order is
 * skipped, so the event can safely be retried.
 */
export const sendOrderConfirmationWorkflow = createWorkflow(
  sendOrderConfirmationWorkflowId,
  (input: { order_id: string }) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: ORDER_EMAIL_FIELDS,
      filters: { id: input.order_id },
      options: { throwIfKeyNotFound: true },
    })

    const notifications = transform({ orders }, ({ orders }) => {
      const order = orders[0]
      if (!order.email || order.no_notification) {
        return []
      }
      return [
        {
          to: order.email,
          channel: "email",
          template: EMAIL_TEMPLATES.ORDER_CONFIRMATION,
          data: toOrderEmailData(order),
          trigger_type: "order.placed",
          resource_id: order.id,
          resource_type: "order",
          idempotency_key: `${EMAIL_TEMPLATES.ORDER_CONFIRMATION}:${order.id}`,
        },
      ]
    })

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
