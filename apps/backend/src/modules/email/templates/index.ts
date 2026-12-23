import { MedusaError } from "@medusajs/framework/utils"
import { orderCancelled } from "./order-cancelled"
import { orderConfirmation } from "./order-confirmation"
import { orderDispatched } from "./order-dispatched"
import { orderRefunded } from "./order-refunded"
import type {
  CancellationEmailData,
  DispatchEmailData,
  EmailContext,
  OrderEmailData,
  RefundEmailData,
  RenderedEmail,
} from "./types"

export const EMAIL_TEMPLATES = {
  ORDER_CONFIRMATION: "order-confirmation",
  ORDER_DISPATCHED: "order-dispatched",
  ORDER_CANCELLED: "order-cancelled",
  ORDER_REFUNDED: "order-refunded",
} as const

/** How each email is named in the admin. */
export const EMAIL_TEMPLATE_LABELS: Record<string, string> = {
  [EMAIL_TEMPLATES.ORDER_CONFIRMATION]: "Order confirmation",
  [EMAIL_TEMPLATES.ORDER_DISPATCHED]: "On its way",
  [EMAIL_TEMPLATES.ORDER_CANCELLED]: "Order cancelled",
  [EMAIL_TEMPLATES.ORDER_REFUNDED]: "Refund",
}

/** Turns a notification's template name and data into the email to send. */
export const renderEmail = (
  template: string,
  data: Record<string, unknown>,
  context: EmailContext
): RenderedEmail => {
  switch (template) {
    case EMAIL_TEMPLATES.ORDER_CONFIRMATION:
      return orderConfirmation(data as unknown as OrderEmailData, context)
    case EMAIL_TEMPLATES.ORDER_DISPATCHED:
      return orderDispatched(data as unknown as DispatchEmailData, context)
    case EMAIL_TEMPLATES.ORDER_CANCELLED:
      return orderCancelled(data as unknown as CancellationEmailData, context)
    case EMAIL_TEMPLATES.ORDER_REFUNDED:
      return orderRefunded(data as unknown as RefundEmailData, context)
    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `There is no email template called "${template}".`
      )
  }
}

export type {
  CancellationEmailData,
  DispatchEmailData,
  OrderEmailData,
  RefundEmailData,
} from "./types"
