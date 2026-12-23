import { formatDispatchDate, orderUrl } from "./format"
import {
  addressBlock,
  button,
  heading,
  layout,
  orderSummary,
  paragraph,
  summaryText,
  textFooter,
} from "./layout"
import { escapeHtml } from "./format"
import type { EmailContext, OrderEmailData, RenderedEmail } from "./types"

/** Sent when an order is placed and paid. */
export const orderConfirmation = (
  data: OrderEmailData,
  context: EmailContext
): RenderedEmail => {
  const greeting = data.first_name ? `Hi ${data.first_name},` : "Hello,"
  const when = data.dispatch_date
    ? `We'll send it on ${formatDispatchDate(data.dispatch_date)} with DPD's next-day service, and email you when it's on its way.`
    : "We'll email you when it's on its way."
  const link = orderUrl(context.storefrontUrl, data)

  return {
    subject: `Order #${data.display_id} confirmed`,
    html: layout({
      preview: `Thank you for your order. ${when}`,
      body: [
        paragraph(escapeHtml(greeting)),
        paragraph(
          `Thank you for your order <strong>#${escapeHtml(data.display_id)}</strong>. ${escapeHtml(when)}`
        ),
        button(link, "View your order"),
        heading("Your order"),
        orderSummary(data),
        heading("Delivering to"),
        addressBlock(data.address),
        ...(data.order_note
          ? [
              heading("Your note"),
              paragraph(escapeHtml(data.order_note).replace(/\r?\n/g, "<br>")),
            ]
          : []),
        heading("When it arrives"),
        paragraph(
          "Your food arrives frozen. Please put it in the freezer straight away. Allergen information is on every pack."
        ),
      ].join("\n"),
    }),
    text: [
      greeting,
      "",
      `Thank you for your order #${data.display_id}. ${when}`,
      "",
      `View your order: ${link}`,
      "",
      summaryText(data),
      "",
      "Delivering to:",
      ...data.address,
      "",
      ...(data.order_note ? ["Your note:", data.order_note, ""] : []),
      "Your food arrives frozen. Please put it in the freezer straight away. Allergen information is on every pack.",
      "",
      textFooter,
    ].join("\n"),
  }
}
