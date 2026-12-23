import {
  createWorkflow,
  transform,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import {
  sendNotificationsStep,
  useQueryGraphStep,
} from "@medusajs/medusa/core-flows"
import { ALERT_TEMPLATES } from "../../modules/ntfy/message"
import type { NewOrderAlertData } from "../../modules/ntfy/message"
import { STAFF_RECIPIENT } from "../../modules/ntfy/service"
import { getOrderNote } from "../../lib/order-note"
import { toNumber } from "../emails/order-email-data"

const ALERT_FIELDS = [
  "id",
  "display_id",
  "item_total",
  "shipping_total",
  "items.product_title",
  "items.title",
  "items.variant_title",
  "items.quantity",
  "shipping_address.postal_code",
  "dispatch_booking.dispatch_date",
  "metadata",
]

export const sendNewOrderAlertWorkflowId = "send-new-order-alert"

/** Tells the staff on their phones that an order has come in. Sent once per order. */
export const sendNewOrderAlertWorkflow = createWorkflow(
  sendNewOrderAlertWorkflowId,
  (input: { order_id: string }) => {
    const { data: orders } = useQueryGraphStep({
      entity: "order",
      fields: ALERT_FIELDS,
      filters: { id: input.order_id },
      options: { throwIfKeyNotFound: true },
    })

    const notifications = transform({ orders }, ({ orders }) => {
      const order = orders[0] as any
      const postcode: string = order.shipping_address?.postal_code ?? ""
      const data: NewOrderAlertData = {
        order_id: order.id,
        display_id: order.display_id,
        total: toNumber(order.item_total) + toNumber(order.shipping_total),
        items: (order.items ?? []).map((item: any) => ({
          title: item.product_title ?? item.title,
          variant:
            item.variant_title && item.variant_title !== "Default variant"
              ? item.variant_title
              : null,
          quantity: toNumber(item.quantity),
        })),
        dispatch_date: order.dispatch_booking?.dispatch_date ?? null,
        postcode_area: postcode.trim().split(/\s+/)[0]?.toUpperCase() || null,
        // Only a flag: ntfy topics can be read by anyone who knows the name.
        has_note: !!getOrderNote(order.metadata),
      }

      return [
        {
          to: STAFF_RECIPIENT,
          channel: "push",
          template: ALERT_TEMPLATES.NEW_ORDER,
          data,
          trigger_type: "order.placed",
          resource_id: order.id,
          resource_type: "order",
          idempotency_key: `${ALERT_TEMPLATES.NEW_ORDER}:${order.id}`,
        },
      ]
    })

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
