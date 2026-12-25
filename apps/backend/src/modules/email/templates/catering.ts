import { BRAND } from "../../../lib/brand"
import { escapeHtml, formatFullDate, formatGbp } from "./format"
import { button, heading, highlight, layout, paragraph, textFooter } from "./layout"
import type { CateringEmailData, EmailContext, RenderedEmail } from "./types"

const eventLines = (data: CateringEmailData) => [
  `${data.event_type} on ${formatFullDate(data.event_date)}`,
  `${data.guests} ${data.guests === 1 ? "guest" : "guests"}`,
  data.location,
]

const balance = (data: CateringEmailData) => data.quote_total - data.deposit

const refundLine = (data: CateringEmailData) =>
  data.refundable_until
    ? `If you cancel by ${formatFullDate(data.refundable_until)}, we'll refund your ${balance(data) <= 0 ? "payment" : "deposit"}.`
    : `Your event is soon, so the ${balance(data) <= 0 ? "payment" : "deposit"} can't be refunded if you cancel.`

const balanceLine = (data: CateringEmailData) =>
  data.balance_due_on
    ? `The remaining ${formatGbp(balance(data))} is due by ${formatFullDate(data.balance_due_on)}. We'll tell you how to pay it.`
    : `Your event is soon, so the remaining ${formatGbp(balance(data))} is due straight away. We'll tell you how to pay it.`

const multiline = (text: string) => escapeHtml(text).replace(/\r?\n/g, "<br>")

const greetingFor = (data: CateringEmailData) =>
  data.first_name ? `Hi ${data.first_name},` : "Hello,"

/** Sent when staff send a quote, or change one. */
export const cateringQuote = (
  data: CateringEmailData,
  { storefrontUrl }: EmailContext
): RenderedEmail => {
  const greeting = greetingFor(data)
  const opening = "Thank you for asking us to cater your event. Here's your quote."
  const inFull = balance(data) <= 0
  const booking = inFull
    ? `To book, pay the full ${formatGbp(data.deposit)}.`
    : `To book, pay a deposit of ${formatGbp(data.deposit)}. ${balanceLine(data)}`
  const action = inFull ? "View quote and pay" : "View quote and pay deposit"

  return {
    subject: `Your catering quote from ${BRAND.name}`,
    html: layout({
      storefrontUrl,
      eyebrow: `Catering enquiry #${data.display_id}`,
      title: "Your catering quote",
      preview: `${formatGbp(data.quote_total)} for your event on ${formatFullDate(data.event_date)}.`,
      body: [
        paragraph(escapeHtml(greeting)),
        paragraph(opening),
        highlight("Quote", formatGbp(data.quote_total), inFull ? "Payable in full to book" : `Deposit to book: ${formatGbp(data.deposit)}`),
        ...(data.quote_message ? [paragraph(multiline(data.quote_message))] : []),
        button(data.quote_url, action),
        heading("Your event"),
        paragraph(eventLines(data).map(escapeHtml).join("<br>")),
        heading("Booking"),
        paragraph(escapeHtml(booking)),
        paragraph(escapeHtml(refundLine(data))),
      ].join("\n"),
    }),
    text: [
      greeting,
      "",
      opening,
      "",
      `Quote: ${formatGbp(data.quote_total)}`,
      ...(data.quote_message ? ["", data.quote_message] : []),
      "",
      ...eventLines(data),
      "",
      booking,
      refundLine(data),
      "",
      `${action}: ${data.quote_url}`,
      "",
      textFooter,
    ].join("\n"),
  }
}

/** The receipt, sent when Stripe confirms the deposit. */
export const cateringDeposit = (
  data: CateringEmailData,
  { storefrontUrl }: EmailContext
): RenderedEmail => {
  const greeting = greetingFor(data)
  const inFull = balance(data) <= 0
  const opening = `We've received your ${inFull ? "payment" : "deposit"} and your event on ${formatFullDate(data.event_date)} is booked. We'll be in touch to plan the details.`
  const paidLabel = inFull ? "Paid in full" : "Deposit paid"
  const left = `Left to pay: ${formatGbp(balance(data))} of ${formatGbp(data.quote_total)}`

  return {
    subject: `${inFull ? "Payment" : "Deposit"} received: your event on ${formatFullDate(data.event_date)} is booked`,
    html: layout({
      storefrontUrl,
      eyebrow: `Catering enquiry #${data.display_id}`,
      title: "Your event is booked",
      preview: opening,
      body: [
        paragraph(escapeHtml(greeting)),
        paragraph(escapeHtml(opening)),
        highlight(
          paidLabel,
          formatGbp(data.deposit),
          inFull ? undefined : left
        ),
        ...(inFull ? [] : [paragraph(escapeHtml(balanceLine(data)))]),
        paragraph(escapeHtml(refundLine(data))),
        button(data.quote_url, "View your booking"),
        heading("Your event"),
        paragraph(eventLines(data).map(escapeHtml).join("<br>")),
      ].join("\n"),
    }),
    text: [
      greeting,
      "",
      opening,
      "",
      `${paidLabel}: ${formatGbp(data.deposit)}`,
      ...(inFull ? [] : [left, balanceLine(data)]),
      refundLine(data),
      "",
      ...eventLines(data),
      "",
      `View your booking: ${data.quote_url}`,
      "",
      textFooter,
    ].join("\n"),
  }
}
