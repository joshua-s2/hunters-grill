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
import { ORDER_EMAIL_FIELDS, toNumber, toOrderEmailData } from "./order-email-data"

const PAYMENT_FIELDS = [
  "id",
  "refunds.id",
  "refunds.amount",
  "refunds.created_at",
  ...ORDER_EMAIL_FIELDS.map((field) => `payment_collection.order.${field}`),
]

export const sendOrderRefundedWorkflowId = "send-order-refunded"

/**
 * Emails the customer about a refund made from the order page in the admin.
 * Refunds made by cancelling the order are covered by the cancellation email.
 */
export const sendOrderRefundedWorkflow = createWorkflow(
  sendOrderRefundedWorkflowId,
  (input: { payment_id: string }) => {
    const { data: payments } = useQueryGraphStep({
      entity: "payment",
      fields: PAYMENT_FIELDS,
      filters: { id: input.payment_id },
      options: { throwIfKeyNotFound: true },
    })

    const notifications = transform({ payments }, ({ payments }) => {
      const payment = payments[0] as any
      const order = payment.payment_collection?.order
      const refunds = [...(payment.refunds ?? [])].sort(
        (a: any, b: any) =>
          new Date(a.created_at).getTime() - new Date(b.created_at).getTime()
      )
      // The event names the payment, not the refund: the newest is this one.
      const refund = refunds[refunds.length - 1]
      if (!order?.email || order.no_notification || !refund) {
        return []
      }

      return [
        {
          to: order.email,
          channel: "email",
          template: EMAIL_TEMPLATES.ORDER_REFUNDED,
          data: {
            ...toOrderEmailData(order),
            refund_id: refund.id,
            amount: toNumber(refund.amount),
            total_refunded: refunds.reduce(
              (sum: number, item: any) => sum + toNumber(item.amount),
              0
            ),
          },
          trigger_type: "payment.refunded",
          resource_id: order.id,
          resource_type: "order",
          idempotency_key: `${EMAIL_TEMPLATES.ORDER_REFUNDED}:${refund.id}`,
        },
      ]
    })

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
