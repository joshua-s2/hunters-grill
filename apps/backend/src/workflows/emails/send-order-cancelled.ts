import { Modules } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  sendNotificationsStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { EMAIL_TEMPLATES } from "../../modules/email/templates"
import {
  ORDER_EMAIL_FIELDS,
  toNumber,
  toOrderEmailData,
} from "./order-email-data"

const CANCELLED_ORDER_FIELDS = [
  ...ORDER_EMAIL_FIELDS,
  "payment_collections.payments.captured_at",
  "payment_collections.payments.refunds.id",
  "payment_collections.payments.refunds.amount",
]

/**
 * The refunds the customer has already had an email about: ones made from
 * the admin before the order was cancelled.
 */
const findEmailedRefundsStep = createStep(
  "find-emailed-refunds",
  async (input: { order_id: string }, { container }) => {
    const notifications = container.resolve(Modules.NOTIFICATION)
    const sent = await notifications.listNotifications(
      { resource_id: input.order_id, channel: "email" },
      { select: ["template", "data"] }
    )
    const refundIds = sent
      .filter((email) => email.template === EMAIL_TEMPLATES.ORDER_REFUNDED)
      .map((email) => email.data?.refund_id)
      .filter((id): id is string => typeof id === "string")
    return new StepResponse([...new Set(refundIds)])
  }
)

export const sendOrderCancelledWorkflowId = "send-order-cancelled"

/**
 * Tells the customer their order was cancelled and what happened to their
 * money. Cancelling refunds what was charged in the same step, so this one
 * email covers the refund too.
 */
export const sendOrderCancelledWorkflow = createWorkflow(
  sendOrderCancelledWorkflowId,
  (input: { order_id: string }) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: CANCELLED_ORDER_FIELDS,
      filters: { id: input.order_id },
      options: { throwIfKeyNotFound: true },
    })

    const emailedRefundIds = findEmailedRefundsStep({
      order_id: input.order_id,
    })

    const notifications = transform(
      { orders, emailedRefundIds },
      ({ orders, emailedRefundIds }) => {
        const order = orders[0] as any
        if (!order.email || order.no_notification) {
          return []
        }
        const payments = (order.payment_collections ?? []).flatMap(
          (collection: any) => collection?.payments ?? []
        )
        // Cancelling refunds whatever is left; anything the customer already
        // heard about is mentioned separately.
        let refunded = 0
        let previouslyRefunded = 0
        for (const refund of payments.flatMap(
          (payment: any) => payment?.refunds ?? []
        )) {
          if (emailedRefundIds.includes(refund?.id)) {
            previouslyRefunded += toNumber(refund?.amount)
          } else {
            refunded += toNumber(refund?.amount)
          }
        }

        return [
          {
            to: order.email,
            channel: "email",
            template: EMAIL_TEMPLATES.ORDER_CANCELLED,
            data: {
              ...toOrderEmailData(order),
              refunded,
              previously_refunded: previouslyRefunded,
              charged: payments.some((payment: any) => !!payment?.captured_at),
            },
            trigger_type: "order.canceled",
            resource_id: order.id,
            resource_type: "order",
            idempotency_key: `${EMAIL_TEMPLATES.ORDER_CANCELLED}:${order.id}`,
          },
        ]
      }
    )

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
