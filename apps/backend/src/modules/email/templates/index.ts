import { MedusaError } from "@medusajs/framework/utils"
import { cateringDeposit, cateringQuote } from "./catering"
import { orderCancelled } from "./order-cancelled"
import { orderConfirmation } from "./order-confirmation"
import { orderDispatched } from "./order-dispatched"
import { orderRefunded } from "./order-refunded"
import { passwordReset } from "./password-reset"
import type {
  CancellationEmailData,
  CateringEmailData,
  DispatchEmailData,
  EmailContext,
  OrderEmailData,
  PasswordResetEmailData,
  RefundEmailData,
  RenderedEmail,
} from "./types"

export const EMAIL_TEMPLATES = {
  ORDER_CONFIRMATION: "order-confirmation",
  ORDER_DISPATCHED: "order-dispatched",
  ORDER_CANCELLED: "order-cancelled",
  ORDER_REFUNDED: "order-refunded",
  PASSWORD_RESET: "password-reset",
  CATERING_QUOTE: "catering-quote",
  CATERING_DEPOSIT: "catering-deposit",
} as const

/** How each email is named in the admin. */
export const EMAIL_TEMPLATE_LABELS: Record<string, string> = {
  [EMAIL_TEMPLATES.ORDER_CONFIRMATION]: "Order confirmation",
  [EMAIL_TEMPLATES.ORDER_DISPATCHED]: "On its way",
  [EMAIL_TEMPLATES.ORDER_CANCELLED]: "Order cancelled",
  [EMAIL_TEMPLATES.ORDER_REFUNDED]: "Refund",
  [EMAIL_TEMPLATES.PASSWORD_RESET]: "Password reset",
  [EMAIL_TEMPLATES.CATERING_QUOTE]: "Catering quote",
  [EMAIL_TEMPLATES.CATERING_DEPOSIT]: "Catering deposit received",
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
    case EMAIL_TEMPLATES.PASSWORD_RESET:
      return passwordReset(data as unknown as PasswordResetEmailData, context)
    case EMAIL_TEMPLATES.CATERING_QUOTE:
      return cateringQuote(data as unknown as CateringEmailData, context)
    case EMAIL_TEMPLATES.CATERING_DEPOSIT:
      return cateringDeposit(data as unknown as CateringEmailData, context)
    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `There is no email template called "${template}".`
      )
  }
}

export type {
  CancellationEmailData,
  CateringEmailData,
  DispatchEmailData,
  OrderEmailData,
  PasswordResetEmailData,
  RefundEmailData,
} from "./types"
