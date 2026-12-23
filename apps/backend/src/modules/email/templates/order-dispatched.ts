import { escapeHtml, orderUrl } from "./format"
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
import type { DispatchEmailData, EmailContext, RenderedEmail } from "./types"

/** Sent when the order is marked as shipped in the admin. */
export const orderDispatched = (
  data: DispatchEmailData,
  context: EmailContext
): RenderedEmail => {
  const greeting = data.first_name ? `Hi ${data.first_name},` : "Hello,"
  const tracked = data.tracking.find((parcel) => parcel.url) ?? data.tracking[0]
  const link = tracked?.url ?? orderUrl(context.storefrontUrl, data)
  const numbers = data.tracking.map((parcel) => parcel.number).join(", ")

  return {
    subject: `Order #${data.display_id} is on its way`,
    html: layout({
      preview: "Your order has left our kitchen and should arrive tomorrow.",
      body: [
        paragraph(escapeHtml(greeting)),
        paragraph(
          `Your order <strong>#${escapeHtml(data.display_id)}</strong> has left our kitchen with DPD and should arrive tomorrow.`
        ),
        numbers
          ? paragraph(`Tracking number: <strong>${escapeHtml(numbers)}</strong>`)
          : "",
        button(link, tracked?.url ? "Track your parcel" : "View your order"),
        heading("When it arrives"),
        paragraph(
          "Please put everything in the freezer straight away. If anything arrives damaged or defrosted, take a photo and reply to this email the same day."
        ),
        heading("Delivering to"),
        addressBlock(data.address),
        heading("Your order"),
        orderSummary(data),
      ].join("\n"),
    }),
    text: [
      greeting,
      "",
      `Your order #${data.display_id} has left our kitchen with DPD and should arrive tomorrow.`,
      ...(numbers ? ["", `Tracking number: ${numbers}`] : []),
      "",
      `${tracked?.url ? "Track your parcel" : "View your order"}: ${link}`,
      "",
      "Please put everything in the freezer straight away. If anything arrives damaged or defrosted, take a photo and reply to this email the same day.",
      "",
      "Delivering to:",
      ...data.address,
      "",
      summaryText(data),
      "",
      textFooter,
    ].join("\n"),
  }
}
