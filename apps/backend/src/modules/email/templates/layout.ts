import { BRAND, COMPANY_DETAILS } from "../../../lib/brand"
import { escapeHtml, formatGbp } from "./format"
import type { OrderEmailData } from "./types"

// Emails can't use the site's stylesheet, so styles are inline. Tables lay it
// out because many email apps still ignore modern CSS. The <style> block only
// adjusts phones: apps that drop it still get a readable email.
const GOLD = "#d4a537"
/** Gold text on white: the brand gold is too pale to read there. */
const DARK_GOLD = "#80590c"
const INK = "#1a1712"
const MUTED = "#665e52"
const LINE = "#e9e2d5"
const TINT = "#fbf5e6"
const PAGE = "#f3eee4"
const FONT = "Helvetica, Arial, sans-serif"
const SERIF = "Georgia, 'Times New Roman', serif"

const TABLE = `role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0"`

export const paragraph = (html: string) =>
  `<p style="margin:0 0 16px;font:16px/1.6 ${FONT};color:${INK}">${html}</p>`

/** The one thing to do. Full width on phones. */
export const button = (href: string, label: string) =>
  `<table role="presentation" class="full" cellpadding="0" cellspacing="0" border="0" style="margin:24px 0"><tr><td align="center" bgcolor="${GOLD}" style="background:${GOLD};border-radius:999px"><a href="${escapeHtml(href)}" style="display:block;padding:15px 32px;font:bold 16px/1.2 ${FONT};color:#000;text-decoration:none">${escapeHtml(label)}</a></td></tr></table>`

export const heading = (text: string) =>
  `<h2 style="margin:32px 0 12px;padding-top:24px;border-top:1px solid ${LINE};font:bold 20px/1.3 ${SERIF};color:${INK}">${escapeHtml(text)}</h2>`

const label = (text: string) =>
  `<p style="margin:0 0 4px;font:bold 12px/1.4 ${FONT};letter-spacing:1px;text-transform:uppercase;color:${DARK_GOLD}">${escapeHtml(text)}</p>`

/** The fact the customer opened the email for, e.g. the dispatch day. */
export const highlight = (title: string, value: string, note?: string) =>
  `<table ${TABLE} style="margin:24px 0"><tr><td bgcolor="${TINT}" style="background:${TINT};border-left:4px solid ${GOLD};padding:16px 20px">${label(title)}<p style="margin:0;font:bold 20px/1.4 ${FONT};color:${INK};word-break:break-word">${escapeHtml(value)}</p>${note ? `<p style="margin:4px 0 0;font:14px/1.5 ${FONT};color:${MUTED}">${escapeHtml(note)}</p>` : ""}</td></tr></table>`

const STEPS = ["Order placed", "On its way", "Delivered"]

/** How far along the order is. `done` counts the finished steps. */
export const progress = (done: number) =>
  `<table ${TABLE} style="margin:24px 0"><tr>${STEPS.map((step, index) => {
    const reached = index < done
    return `<td width="33%" valign="top" style="padding:0 ${index < 2 ? 6 : 0}px 0 0"><div style="height:4px;line-height:4px;font-size:0;background:${reached ? GOLD : LINE}">&nbsp;</div><p style="margin:8px 0 0;font:${reached ? "bold " : ""}13px/1.4 ${FONT};color:${reached ? INK : MUTED}">${step}</p></td>`
  }).join("")}</tr></table>`

const row = (name: string, value: string, strong = false) =>
  `<tr><td style="padding:${strong ? 12 : 4}px 0 4px;font:${strong ? "bold 17px" : "15px"}/1.5 ${FONT};color:${strong ? INK : MUTED}">${name}</td><td align="right" style="padding:${strong ? 12 : 4}px 0 4px;white-space:nowrap;font:${strong ? "bold 17px" : "15px"}/1.5 ${FONT};color:${INK}">${value}</td></tr>`

type SummaryOptions = {
  /** Everything given back so far, so the figures always add up. */
  refunded?: number
  /** False when the card was only held: the total was never paid. */
  charged?: boolean
}

const totalLabel = (charged: boolean) => (charged ? "Total paid" : "Order total")

/** The items and money, the same in every order email. */
export const orderSummary = (
  data: OrderEmailData,
  { refunded = 0, charged = true }: SummaryOptions = {}
) => {
  const items = data.items
    .map(
      (item) =>
        `<tr><td valign="top" style="padding:12px 0;border-bottom:1px solid ${LINE};font:16px/1.5 ${FONT};color:${INK}"><strong>${item.quantity} &times;</strong> ${escapeHtml(item.title)}${item.variant ? `<br><span style="font-size:14px;color:${MUTED}">${escapeHtml(item.variant)}</span>` : ""}</td><td align="right" valign="top" style="padding:12px 0 12px 16px;border-bottom:1px solid ${LINE};white-space:nowrap;font:16px/1.5 ${FONT};color:${INK}">${formatGbp(item.total)}</td></tr>`
    )
    .join("")

  return `<table ${TABLE}>${items}</table>
<table ${TABLE} style="margin-top:12px">
${row("Food", formatGbp(data.item_subtotal))}
${data.discount_total > 0 ? row("Discount", `&minus;${formatGbp(data.discount_total)}`) : ""}
${row(escapeHtml(data.shipping_method ?? "Delivery"), formatGbp(data.shipping_total))}
${row(totalLabel(charged), formatGbp(data.total), true)}
${refunded > 0 ? row("Refunded", `&minus;${formatGbp(refunded)}`) + row("Paid after refund", formatGbp(data.total - refunded), true) : ""}
</table>`
}

export const addressBlock = (lines: string[]) =>
  paragraph(lines.map(escapeHtml).join("<br>"))

export const summaryText = (
  data: OrderEmailData,
  { refunded = 0, charged = true }: SummaryOptions = {}
) =>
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
    `${totalLabel(charged)}: ${formatGbp(data.total)}`,
    ...(refunded > 0
      ? [
          `Refunded: -${formatGbp(refunded)}`,
          `Paid after refund: ${formatGbp(data.total - refunded)}`,
        ]
      : []),
  ].join("\n")

const contactText = `Questions? Reply to this email or WhatsApp us on ${BRAND.whatsappDisplay}.`

export const textFooter = `${contactText}\n\n${COMPANY_DETAILS}`

/** Wraps an email's body in the black-and-gold frame. */
export const layout = ({
  preview,
  eyebrow,
  title,
  body,
  storefrontUrl,
}: {
  /** The line email apps show next to the subject. */
  preview: string
  /** Small line above the title, e.g. "Order #42". */
  eyebrow?: string
  title: string
  body: string
  /** The logo is loaded from the shop. Its alt text shows if images are off. */
  storefrontUrl: string
}) => `<!DOCTYPE html>
<html lang="en-GB">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light only"><title>${escapeHtml(title)}</title>
<style>:root{color-scheme:light only}@media (max-width:520px){.outer{padding:0!important}.pad{padding-left:20px!important;padding-right:20px!important}.full{width:100%!important}.title{font-size:28px!important}}</style></head>
<body style="margin:0;padding:0;background:${PAGE}">
<div style="display:none;max-height:0;overflow:hidden">${escapeHtml(preview)}${"&#847;&zwnj;&nbsp;".repeat(60)}</div>
<table ${TABLE} bgcolor="${PAGE}" style="background:${PAGE}"><tr><td class="outer" align="center" style="padding:32px 12px">
<table ${TABLE} style="max-width:600px">
<tr><td align="center" bgcolor="#0b0b0b" style="background:#0b0b0b;padding:20px;border-bottom:4px solid ${GOLD}"><a href="${escapeHtml(storefrontUrl)}" style="text-decoration:none;font:bold 24px ${SERIF};color:${GOLD}"><img src="${escapeHtml(storefrontUrl)}/brand/logo-gold.png" width="184" height="96" alt="${escapeHtml(BRAND.name)}" style="display:block;border:0;font:bold 24px ${SERIF};color:${GOLD}"></a></td></tr>
<tr><td class="pad" bgcolor="#ffffff" style="background:#fff;padding:36px 40px">${eyebrow ? label(eyebrow) : ""}<h1 class="title" style="margin:0 0 20px;font:bold 32px/1.2 ${SERIF};color:${INK}">${escapeHtml(title)}</h1>
${body}</td></tr>
<tr><td class="pad" align="center" bgcolor="#0b0b0b" style="background:#0b0b0b;padding:28px 40px"><p style="margin:0 0 8px;font:bold 16px/1.5 ${FONT};color:#f4efe6">Questions? We're happy to help.</p><p style="margin:0 0 20px;font:15px/1.6 ${FONT};color:#d8cfbd">Reply to this email or <a href="https://wa.me/${BRAND.whatsappNumber}" style="color:${GOLD}">WhatsApp us on ${BRAND.whatsappDisplay}</a></p><p style="margin:0;font:13px/1.6 ${FONT};color:#b8af9f"><a href="${escapeHtml(storefrontUrl)}" style="color:#b8af9f">Visit the shop</a> &nbsp;&middot;&nbsp; <a href="${BRAND.instagram}" style="color:#b8af9f">Instagram</a><br>${escapeHtml(COMPANY_DETAILS)}</p></td></tr>
</table></td></tr></table>
</body></html>`
