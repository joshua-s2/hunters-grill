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

const FULFILLMENT_FIELDS = [
  "id",
  "labels.tracking_number",
  "labels.tracking_url",
  ...ORDER_EMAIL_FIELDS.map((field) => `order.${field}`),
]

export const sendOrderDispatchedWorkflowId = "send-order-dispatched"

/** Emails the customer when a parcel (a shipped fulfillment) leaves the kitchen. */
export const sendOrderDispatchedWorkflow = createWorkflow(
  sendOrderDispatchedWorkflowId,
  (input: { fulfillment_id: string }) => {
    const { data: fulfillments } = useQueryGraphStep({
      entity: "fulfillment",
      fields: FULFILLMENT_FIELDS,
      filters: { id: input.fulfillment_id },
      options: { throwIfKeyNotFound: true },
    })

    const notifications = transform({ fulfillments }, ({ fulfillments }) => {
      const fulfillment = fulfillments[0] as any
      const order = fulfillment.order
      if (!order?.email || order.no_notification) {
        return []
      }
      return [
        {
          to: order.email,
          channel: "email",
          template: EMAIL_TEMPLATES.ORDER_DISPATCHED,
          data: {
            ...toOrderEmailData(order),
            tracking: (fulfillment.labels ?? [])
              .filter((label: any) => label?.tracking_number)
              .map((label: any) => ({
                number: label.tracking_number,
                url: /^https?:\/\//.test(label.tracking_url ?? "")
                  ? label.tracking_url
                  : null,
              })),
          },
          trigger_type: "shipment.created",
          // Every email is filed under its order, so the admin can list them.
          resource_id: order.id,
          resource_type: "order",
          idempotency_key: `${EMAIL_TEMPLATES.ORDER_DISPATCHED}:${fulfillment.id}`,
        },
      ]
    })

    return new WorkflowResponse(sendNotificationsStep(notifications))
  }
)
