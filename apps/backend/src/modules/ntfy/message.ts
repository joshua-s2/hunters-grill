import { MedusaError } from "@medusajs/framework/utils"
import { formatDispatchDate, formatFullDate, formatGbp } from "../email/templates/format"

/** What the new-order alert needs. Kept small: the details live in the admin. */
export type NewOrderAlertData = {
  order_id: string
  display_id: number | string
  total: number
  items: { title: string; variant: string | null; quantity: number }[]
  /** YYYY-MM-DD, when known. */
  dispatch_date: string | null
  /** The first half of the postcode, e.g. "SW1A". */
  postcode_area: string | null
  /** Whether the customer left a note. The note itself stays in the admin. */
  has_note?: boolean
}

/** No name, contact details or location: those stay in the admin. */
export type CateringAlertData = {
  enquiry_id: string
  display_id: number
  event_type: string
  /** YYYY-MM-DD */
  event_date: string
  guests: number
  /** In pounds. */
  deposit: number
}

export const ALERT_TEMPLATES = {
  NEW_ORDER: "new-order-alert",
  CATERING_ENQUIRY: "catering-enquiry-alert",
  CATERING_DEPOSIT: "catering-deposit-alert",
} as const

/** A phone notification: plain text, as ntfy shows it. */
export type RenderedAlert = {
  title: string
  message: string
  /** Opened when the notification is tapped. */
  url: string
  /** ntfy shows these as emoji next to the title. */
  tags: string[]
}

/** ntfy's limit is 4,096 bytes, so long orders are cut short. */
const MAX_ITEM_LINES = 15

/**
 * The new-order notification. No customer name or address: those stay in the
 * admin, which is behind Tailscale.
 */
export const renderNewOrderAlert = (
  data: NewOrderAlertData,
  context: { adminUrl: string }
): RenderedAlert => {
  const items = data.items
    .slice(0, MAX_ITEM_LINES)
    .map(
      (item) =>
        `${item.quantity} × ${item.title}${item.variant ? ` (${item.variant})` : ""}`
    )
  const hidden = data.items.length - MAX_ITEM_LINES
  if (hidden > 0) {
    items.push(`…and ${hidden} more`)
  }

  return {
    title: `New order #${data.display_id} · ${formatGbp(data.total)}`,
    message: [
      ...items,
      "",
      data.dispatch_date
        ? `Leaves the kitchen: ${formatDispatchDate(data.dispatch_date)}`
        : "Dispatch day: not booked yet, check the admin",
      ...(data.postcode_area ? [`Delivering to: ${data.postcode_area}`] : []),
      ...(data.has_note ? ["📝 Has a note, see the admin"] : []),
    ].join("\n"),
    url: `${context.adminUrl}/orders/${encodeURIComponent(data.order_id)}`,
    tags: ["shopping_cart"],
  }
}

const renderCateringAlert = (
  title: string,
  data: CateringAlertData,
  context: { adminUrl: string }
): RenderedAlert => ({
  title,
  message: `${data.event_type}, ${data.guests} guests\n${formatFullDate(data.event_date)}`,
  url: `${context.adminUrl}/catering/${encodeURIComponent(data.enquiry_id)}`,
  tags: ["fork_and_knife"],
})

export const renderAlert = (
  template: string,
  data: Record<string, unknown>,
  context: { adminUrl: string }
): RenderedAlert => {
  switch (template) {
    case ALERT_TEMPLATES.NEW_ORDER:
      return renderNewOrderAlert(data as unknown as NewOrderAlertData, context)
    case ALERT_TEMPLATES.CATERING_ENQUIRY: {
      const enquiry = data as unknown as CateringAlertData
      return renderCateringAlert(
        `New catering enquiry #${enquiry.display_id}`,
        enquiry,
        context
      )
    }
    case ALERT_TEMPLATES.CATERING_DEPOSIT: {
      const enquiry = data as unknown as CateringAlertData
      return renderCateringAlert(
        `Catering deposit paid #${enquiry.display_id} · ${formatGbp(enquiry.deposit)}`,
        enquiry,
        context
      )
    }
    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `There is no phone alert called "${template}".`
      )
  }
}
