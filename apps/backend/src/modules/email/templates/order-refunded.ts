import { escapeHtml, formatGbp, orderUrl } from "./format"
import {
  button,
  heading,
  layout,
  orderSummary,
  paragraph,
  summaryText,
  textFooter,
} from "./layout"
import type { EmailContext, RefundEmailData, RenderedEmail } from "./types"

/** Sent when money is refunded on an order from the admin. */
export const orderRefunded = (
  data: RefundEmailData,
  context: EmailContext
): RenderedEmail => {
  const greeting = data.first_name ? `Hi ${data.first_name},` : "Hello,"
  const amount = formatGbp(data.amount)
  const opening = `We've refunded ${amount} for your order #${data.display_id}. It usually shows on the card or account you paid with within 5 to 10 working days, depending on your bank.`
  // Only worth saying when there has been more than one refund.
  const runningTotal =
    data.total_refunded > data.amount
      ? `That makes ${formatGbp(data.total_refunded)} refunded on this order in total.`
      : ""
  const link = orderUrl(context.storefrontUrl, data)

  return {
    subject: `Refund of ${amount} for order #${data.display_id}`,
    html: layout({
      preview: `We've refunded ${amount} for your order.`,
      body: [
        paragraph(escapeHtml(greeting)),
        paragraph(
          `We've refunded <strong>${escapeHtml(amount)}</strong> for your order <strong>#${escapeHtml(data.display_id)}</strong>. It usually shows on the card or account you paid with within 5 to 10 working days, depending on your bank.`
        ),
        runningTotal ? paragraph(escapeHtml(runningTotal)) : "",
        button(link, "View your order"),
        heading("Your order"),
        orderSummary(data),
      ].join("\n"),
    }),
    text: [
      greeting,
      "",
      opening,
      ...(runningTotal ? ["", runningTotal] : []),
      "",
      `View your order: ${link}`,
      "",
      summaryText(data),
      "",
      textFooter,
    ].join("\n"),
  }
}
