import { escapeHtml, formatDispatchDate } from "../../modules/email/templates/format"
import { describeAllergens } from "../allergens"
import { BRAND } from "../brand"

export type PackingSlipAllergens = {
  contains: string[]
  cereal_types: string | null
  nut_types: string | null
  may_contain: string[]
}

export type PackingSlipData = {
  display_id: number | string
  canceled: boolean
  /** "2026-12-17", or null if the order has no dispatch day booked. */
  dispatch_date: string | null
  address: string[]
  phone: string | null
  order_note: string | null
  items: {
    title: string
    variant: string | null
    quantity: number
    /** null means nobody has entered them, which is not the same as none. */
    allergens: PackingSlipAllergens | null
  }[]
}

// With no page margin the browser has nowhere to print its own header and footer,
// which would put the date and the admin's address on the customer's slip. The
// .sheet table makes the margins instead: its head and foot repeat on every page.
const STYLES = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
body { margin: 0; font: 11pt/1.4 Helvetica, Arial, sans-serif; color: #000; background: #fff; }
header { display: flex; justify-content: space-between; align-items: flex-end; padding-bottom: 8pt; border-bottom: 2pt solid #000; }
h1 { margin: 0; font: bold 20pt Georgia, serif; }
h2 { margin: 0 0 4pt; font-size: 10pt; text-transform: uppercase; letter-spacing: .05em; }
p { margin: 0; overflow-wrap: anywhere; }
.order { font-size: 16pt; font-weight: bold; }
.details { display: flex; gap: 24pt; margin: 14pt 0; }
.details > div { flex: 1; min-width: 0; }
.big { font-size: 13pt; font-weight: bold; }
.box { margin: 14pt 0; padding: 8pt 10pt; border: 1.5pt solid #000; break-inside: avoid; }
.canceled { font-size: 16pt; font-weight: bold; text-align: center; }
.note { white-space: pre-line; }
table { width: 100%; border-collapse: collapse; }
.sheet > * > tr > td { padding: 0 14mm; }
.sheet > thead > tr > td, .sheet > tfoot > tr > td { height: 14mm; }
.items th { padding: 4pt 6pt; border-bottom: 1.5pt solid #000; text-align: left; font-size: 10pt; }
.items td { padding: 8pt 6pt; border-bottom: .5pt solid #888; vertical-align: top; overflow-wrap: anywhere; }
.items tr { break-inside: avoid; }
.items .qty { width: 36pt; font-size: 14pt; font-weight: bold; }
.items .packed { width: 50pt; text-align: center; }
.tick { display: inline-block; width: 13pt; height: 13pt; border: 1.25pt solid #000; }
.allergens { margin-top: 3pt; font-size: 10pt; }
footer { margin-top: 16pt; font-size: 9.5pt; }
`

const allergenLines = (allergens: PackingSlipAllergens | null): string => {
  if (!allergens) {
    return `<p class="allergens"><strong>Allergens not recorded. Check before packing.</strong></p>`
  }
  const contains = describeAllergens(allergens.contains, allergens)
  const mayContain = describeAllergens(allergens.may_contain, allergens)
  return [
    contains.length
      ? `<p class="allergens"><strong>Contains: ${escapeHtml(contains.join(", "))}</strong></p>`
      : `<p class="allergens">Contains none of the 14 major allergens as ingredients</p>`,
    mayContain.length
      ? `<p class="allergens">May contain: ${escapeHtml(mayContain.join(", "))}</p>`
      : "",
  ].join("")
}

/**
 * The slip that goes in the box, as a page to print on A4. It has no prices, as
 * an order may be a gift, and works in black and white.
 */
export const renderPackingSlip = (data: PackingSlipData): string => {
  const rows = data.items
    .map(
      (item) =>
        `<tr><td class="qty">${item.quantity}</td><td><strong>${escapeHtml(item.title)}</strong>${item.variant ? ` (${escapeHtml(item.variant)})` : ""}${allergenLines(item.allergens)}</td><td class="packed"><span class="tick"></span></td></tr>`
    )
    .join("")
  const count = data.items.reduce((sum, item) => sum + item.quantity, 0)

  return `<!DOCTYPE html>
<html lang="en-GB">
<head><meta charset="utf-8"><title>Packing slip ${escapeHtml(data.display_id)}</title><style>${STYLES}</style></head>
<body>
<table class="sheet" role="presentation"><thead><tr><td></td></tr></thead><tfoot><tr><td></td></tr></tfoot><tbody><tr><td>
<header><h1>${escapeHtml(BRAND.name)}</h1><p class="order">Order #${escapeHtml(data.display_id)}</p></header>
${data.canceled ? `<p class="box canceled">CANCELLED: DO NOT SEND</p>` : ""}
<div class="details">
<div><h2>Deliver to</h2><p>${data.address.length ? data.address.map(escapeHtml).join("<br>") : "No delivery address"}</p>${data.phone ? `<p>Phone: ${escapeHtml(data.phone)}</p>` : ""}</div>
<div><h2>Dispatch</h2><p class="big">${data.dispatch_date ? escapeHtml(formatDispatchDate(data.dispatch_date)) : "No dispatch day booked"}</p></div>
</div>
${data.order_note ? `<div class="box"><h2>Note from the customer</h2><p class="note">${escapeHtml(data.order_note)}</p></div>` : ""}
<table class="items"><thead><tr><th>Qty</th><th>Item (${count} in total)</th><th class="packed">Packed</th></tr></thead><tbody>${rows}</tbody></table>
<footer><p>Questions about your order or allergens? WhatsApp ${escapeHtml(BRAND.whatsappDisplay)} or email ${escapeHtml(BRAND.email)}.</p><p>${escapeHtml(BRAND.legalName)}</p></footer>
</td></tr></tbody></table>
</body></html>`
}
