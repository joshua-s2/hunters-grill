import { MedusaError } from "@medusajs/framework/utils"
import { formatDispatchDate, formatGbp } from "../email/templates/format"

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

export const ALERT_TEMPLATES = {
  NEW_ORDER: "new-order-alert",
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

export const renderAlert = (
  template: string,
  data: Record<string, unknown>,
  context: { adminUrl: string }
): RenderedAlert => {
  switch (template) {
    case ALERT_TEMPLATES.NEW_ORDER:
      return renderNewOrderAlert(data as unknown as NewOrderAlertData, context)
    default:
      throw new MedusaError(
        MedusaError.Types.INVALID_DATA,
        `There is no phone alert called "${template}".`
      )
  }
}
