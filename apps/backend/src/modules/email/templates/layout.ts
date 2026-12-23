import { BRAND } from "../../../lib/brand"
import { escapeHtml, formatGbp } from "./format"
import type { OrderEmailData } from "./types"

// Emails can't use the site's stylesheet, so every style is inline. Tables lay
// it out because many email apps still ignore modern CSS.
const GOLD = "#b8862b"
const INK = "#1a1a1a"
const MUTED = "#6b6459"
const FONT = "Helvetica, Arial, sans-serif"

export const paragraph = (html: string) =>
  `<p style="margin:0 0 16px;font:16px/1.5 ${FONT};color:${INK}">${html}</p>`

export const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="background:${GOLD};border-radius:999px"><a href="${escapeHtml(href)}" style="display:inline-block;padding:12px 24px;font:bold 15px ${FONT};color:#000;text-decoration:none">${escapeHtml(label)}</a></td></tr></table>`

export const heading = (text: string) =>
  `<h2 style="margin:24px 0 8px;font:bold 18px ${FONT};color:${INK}">${escapeHtml(text)}</h2>`

const row = (label: string, value: string, strong = false) =>
  `<tr><td style="padding:4px 0;font:${strong ? "bold " : ""}15px ${FONT};color:${strong ? INK : MUTED}">${label}</td><td align="right" style="padding:4px 0;font:${strong ? "bold " : ""}15px ${FONT};color:${INK}">${value}</td></tr>`

/** The items and money, the same in every order email. */
export const orderSummary = (data: OrderEmailData) => {
  const items = data.items
    .map(
      (item) =>
        `<tr><td style="padding:8px 0;border-bottom:1px solid #eee;font:15px ${FONT};color:${INK}">${escapeHtml(item.title)}${item.variant ? `<br><span style="color:${MUTED};font-size:13px">${escapeHtml(item.variant)}</span>` : ""}</td><td align="center" style="padding:8px;border-bottom:1px solid #eee;font:15px ${FONT};color:${MUTED}">&times;&nbsp;${item.quantity}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #eee;font:15px ${FONT};color:${INK}">${formatGbp(item.total)}</td></tr>`
    )
    .join("")

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${items}</table>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px">
${row("Food", formatGbp(data.item_subtotal))}
${data.discount_total > 0 ? row("Discount", `&minus;${formatGbp(data.discount_total)}`) : ""}
${row(escapeHtml(data.shipping_method ?? "Delivery"), formatGbp(data.shipping_total))}
${row("Total paid", formatGbp(data.total), true)}
</table>`
}

export const addressBlock = (lines: string[]) =>
  paragraph(lines.map(escapeHtml).join("<br>"))

export const summaryText = (data: OrderEmailData) =>
  [
    ...data.items.map(
      (item) =>
        `${item.quantity} x ${item.title}${item.variant ? ` (${item.variant})` : ""}: ${formatGbp(item.total)}`
    ),
    "",
    `Food: ${formatGbp(data.item_subtotal)}`,
    ...(data.discount_total > 0
      ? [`Discount: -${formatGbp(data.discount_total)}`]
      : []),
    `${data.shipping_method ?? "Delivery"}: ${formatGbp(data.shipping_total)}`,
    `Total paid: ${formatGbp(data.total)}`,
  ].join("\n")

const contactText = `Questions? Reply to this email or WhatsApp us on ${BRAND.whatsappDisplay}.`

export const textFooter = `${contactText}\n\n${BRAND.legalName}`

/** Wraps an email's body in the black-and-gold frame. */
export const layout = ({
  preview,
  body,
}: {
  /** The line email apps show next to the subject. */
  preview: string
  body: string
}) => `<!DOCTYPE html>
<html lang="en-GB">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${escapeHtml(BRAND.name)}</title></head>
<body style="margin:0;padding:0;background:#f4f1ec">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f1ec"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px">
<tr><td style="background:#000;padding:20px 28px;border-radius:12px 12px 0 0;border-bottom:3px solid ${GOLD}"><span style="font:bold 22px Georgia, serif;color:${GOLD}">${escapeHtml(BRAND.name)}</span></td></tr>
<tr><td style="background:#fff;padding:28px;border-radius:0 0 12px 12px">${body}
<p style="margin:24px 0 0;padding-top:16px;border-top:1px solid #eee;font:14px/1.5 ${FONT};color:${MUTED}">Questions? Reply to this email or <a href="https://wa.me/${BRAND.whatsappNumber}" style="color:${GOLD}">WhatsApp us on ${BRAND.whatsappDisplay}</a>.</p>
</td></tr>
<tr><td align="center" style="padding:16px;font:12px ${FONT};color:${MUTED}">${escapeHtml(BRAND.legalName)}</td></tr>
</table></td></tr></table>
</body></html>`
