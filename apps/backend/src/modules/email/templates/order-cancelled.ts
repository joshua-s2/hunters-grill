import { escapeHtml, formatGbp } from "./format"
import {
  heading,
  layout,
  orderSummary,
  paragraph,
  summaryText,
  textFooter,
} from "./layout"
import type { CancellationEmailData, EmailContext, RenderedEmail } from "./types"

/** What happened to the customer's money, in one sentence. */
const moneyLine = (data: CancellationEmailData) => {
  const earlier = data.previously_refunded ?? 0
  if (data.refunded > 0 && earlier > 0) {
    return `We've refunded the remaining ${formatGbp(data.refunded)} to the card or account you paid with, making ${formatGbp(data.refunded + earlier)} refunded in total. It usually shows within 5 to 10 working days, depending on your bank.`
  }
  if (data.refunded > 0) {
    return `We've refunded ${formatGbp(data.refunded)} to the card or account you paid with. It usually shows within 5 to 10 working days, depending on your bank.`
  }
  if (earlier > 0) {
    return `Your payment of ${formatGbp(earlier)} has already been refunded.`
  }
  if (!data.charged) {
    return "You haven't been charged. If your bank shows a pending payment, it will disappear within a few days."
  }
  return "We'll refund your payment and email you when it's done."
}

/** Sent when an order is cancelled in the admin. */
export const orderCancelled = (
  data: CancellationEmailData,
  _context: EmailContext
): RenderedEmail => {
  const greeting = data.first_name ? `Hi ${data.first_name},` : "Hello,"
  const opening = `Your order #${data.display_id} has been cancelled and won't be sent.`
  const money = moneyLine(data)

  return {
    subject: `Order #${data.display_id} cancelled`,
    html: layout({
      preview: money,
      body: [
        paragraph(escapeHtml(greeting)),
        paragraph(
          `Your order <strong>#${escapeHtml(data.display_id)}</strong> has been cancelled and won't be sent.`
        ),
        paragraph(escapeHtml(money)),
        paragraph(
          "If you didn't expect this, or you'd still like the food, reply to this email and we'll sort it out."
        ),
        heading("Cancelled order"),
        orderSummary(data),
      ].join("\n"),
    }),
    text: [
      greeting,
      "",
      opening,
      "",
      money,
      "",
      "If you didn't expect this, or you'd still like the food, reply to this email and we'll sort it out.",
      "",
      "Cancelled order:",
      summaryText(data),
      "",
      textFooter,
    ].join("\n"),
  }
}
