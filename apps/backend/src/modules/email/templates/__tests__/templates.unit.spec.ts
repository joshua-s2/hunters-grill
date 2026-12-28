import { describe, expect, it } from "@jest/globals"
import { toOrderEmailData } from "../../../../workflows/emails/order-email-data"
import { EMAIL_TEMPLATES, renderEmail } from ".."
import { escapeHtml, formatDispatchDate, formatGbp } from "../format"
import type {
  CancellationEmailData,
  DispatchEmailData,
  OrderEmailData,
  RefundEmailData,
} from "../types"

const context = { storefrontUrl: "https://shop.example" }

const order = (overrides: Partial<OrderEmailData> = {}): OrderEmailData => ({
  order_id: "order_123",
  display_id: 39,
  country_code: "gb",
  first_name: "Ada",
  items: [{ title: "BBQ Turkey Wings", variant: "1kg", quantity: 3, total: 45 }],
  item_subtotal: 45,
  discount_total: 0,
  shipping_total: 9,
  total: 54,
  shipping_method: "DPD Next Day",
  address: ["Ada Lovelace", "1 Test Street", "London", "SW1A 1AA"],
  dispatch_date: "2026-12-17",
  ...overrides,
})

const dispatch = (
  overrides: Partial<DispatchEmailData> = {}
): DispatchEmailData => ({
  ...order(),
  tracking: [
    { number: "15501234567890", url: "https://track.dpd.co.uk/parcels/15501234567890" },
  ],
  ...overrides,
})

describe("format helpers", () => {
  it("escapes HTML", () => {
    expect(escapeHtml(`<b>"Tom" & 'Jerry'</b>`)).toBe(
      "&lt;b&gt;&quot;Tom&quot; &amp; &#39;Jerry&#39;&lt;/b&gt;"
    )
    expect(escapeHtml(null)).toBe("")
  })

  it("formats pounds", () => {
    expect(formatGbp(54)).toBe("£54.00")
    expect(formatGbp(1234.5)).toBe("£1,234.50")
  })

  it("formats the dispatch date without a comma", () => {
    expect(formatDispatchDate("2026-12-17")).toBe("Thursday 17 December")
  })
})

describe("order confirmation", () => {
  it("has the subject, date, totals and order link", () => {
    const email = renderEmail(EMAIL_TEMPLATES.ORDER_CONFIRMATION, order(), context)

    expect(email.subject).toBe("Order #39 confirmed")
    for (const part of [email.html, email.text]) {
      expect(part).toContain("Thursday 17 December")
      expect(part).toContain("£54.00")
      expect(part).toContain("https://shop.example/gb/order/order_123/confirmed")
    }
    expect(email.text).toContain("3 x BBQ Turkey Wings (1kg): £45.00")
  })

  it("escapes what the customer typed", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CONFIRMATION,
      order({
        first_name: "<script>alert(1)</script>",
        address: ['Flat "A" & <b>B</b>'],
      }),
      context
    )

    expect(email.html).not.toContain("<script>")
    expect(email.html).not.toContain("<b>B</b>")
    expect(email.html).toContain("&lt;script&gt;")
    expect(email.html).toContain("Flat &quot;A&quot; &amp; &lt;b&gt;B&lt;/b&gt;")
  })

  it("shows a discount only when there is one", () => {
    const plain = renderEmail(EMAIL_TEMPLATES.ORDER_CONFIRMATION, order(), context)
    expect(plain.text).not.toContain("Discount")

    const discounted = renderEmail(
      EMAIL_TEMPLATES.ORDER_CONFIRMATION,
      order({ discount_total: 5, total: 49 }),
      context
    )
    expect(discounted.text).toContain("Discount: -£5.00")
    expect(discounted.text).toContain("Total paid: £49.00")
  })

  it("still reads well without a dispatch date or name", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CONFIRMATION,
      order({ dispatch_date: null, first_name: "" }),
      context
    )

    expect(email.text.startsWith("Hello,")).toBe(true)
    expect(email.text).not.toContain("undefined")
    expect(email.text).not.toContain("null")
  })
})

describe("order note", () => {
  it("shows the customer's note, escaped, in the confirmation", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CONFIRMATION,
      order({ order_note: "Leave with no. 3\n<b>thanks</b>" }),
      context
    )

    expect(email.html).toContain("Your note")
    expect(email.html).toContain(
      "Leave with no. 3<br>&lt;b&gt;thanks&lt;/b&gt;"
    )
    expect(email.text).toContain(
      "Your note:\nLeave with no. 3\n<b>thanks</b>"
    )
  })

  it("leaves the section out without a note", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CONFIRMATION,
      order(),
      context
    )

    expect(email.html).not.toContain("Your note")
    expect(email.text).not.toContain("Your note")
  })

  it("reads the note from order metadata", () => {
    const note = (metadata?: Record<string, unknown>) =>
      toOrderEmailData({ id: "o", metadata }).order_note

    expect(note({ order_note: "  Ring twice " })).toBe("Ring twice")
    expect(note({ order_note: "  " })).toBeNull()
    expect(note()).toBeNull()
  })
})

describe("order dispatched", () => {
  it("links to DPD tracking", () => {
    const email = renderEmail(EMAIL_TEMPLATES.ORDER_DISPATCHED, dispatch(), context)

    expect(email.subject).toBe("Order #39 is on its way")
    expect(email.text).toContain("Tracking number: 15501234567890")
    expect(email.text).toContain(
      "Track your parcel: https://track.dpd.co.uk/parcels/15501234567890"
    )
  })

  it("falls back to the order page without a tracking link", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_DISPATCHED,
      dispatch({ tracking: [] }),
      context
    )

    expect(email.text).not.toContain("Tracking number")
    expect(email.text).toContain(
      "View your order: https://shop.example/gb/order/order_123/confirmed"
    )
  })
})

const cancellation = (
  overrides: Partial<CancellationEmailData> = {}
): CancellationEmailData => ({
  ...order(),
  refunded: 54,
  previously_refunded: 0,
  charged: true,
  ...overrides,
})

describe("order cancelled", () => {
  it("states the refund", () => {
    const email = renderEmail(EMAIL_TEMPLATES.ORDER_CANCELLED, cancellation(), context)

    expect(email.subject).toBe("Order #39 cancelled")
    expect(email.text).toContain("We've refunded £54.00 to the card or account you paid with.")
    expect(email.text).toContain("Total paid: £54.00")
  })

  it("adds up an earlier partial refund", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CANCELLED,
      cancellation({ refunded: 49, previously_refunded: 5 }),
      context
    )

    expect(email.text).toContain(
      "We've refunded the remaining £49.00 to the card or account you paid with, making £54.00 refunded in total."
    )
  })

  it("says nothing was taken when the card was only held", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CANCELLED,
      cancellation({ refunded: 0, charged: false }),
      context
    )

    expect(email.text).toContain("You haven't been charged.")
    for (const part of [email.html, email.text]) {
      expect(part).toContain("Order total")
      expect(part).not.toContain("Total paid")
    }
  })

  it("mentions an earlier full refund", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_CANCELLED,
      cancellation({ refunded: 0, previously_refunded: 54 }),
      context
    )

    expect(email.text).toContain("Your payment of £54.00 has already been refunded.")
  })
})

const refund = (overrides: Partial<RefundEmailData> = {}): RefundEmailData => ({
  ...order(),
  refund_id: "ref_1",
  amount: 5,
  total_refunded: 5,
  ...overrides,
})

describe("order refunded", () => {
  it("states the amount", () => {
    const email = renderEmail(EMAIL_TEMPLATES.ORDER_REFUNDED, refund(), context)

    expect(email.subject).toBe("Refund of £5.00 for order #39")
    expect(email.text).toContain("We've refunded £5.00 for your order #39.")
    expect(email.text).not.toContain("in total")
  })

  it("shows figures that add up after the refund", () => {
    const email = renderEmail(EMAIL_TEMPLATES.ORDER_REFUNDED, refund(), context)

    expect(email.text).toContain(
      "Total paid: £54.00\nRefunded: -£5.00\nPaid after refund: £49.00"
    )
    expect(email.html).toContain("&minus;£5.00")
    expect(email.html).toContain("£49.00")
  })

  it("gives the running total after more than one refund", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.ORDER_REFUNDED,
      refund({ amount: 10, total_refunded: 15 }),
      context
    )

    expect(email.text).toContain("That makes £15.00 refunded on this order in total.")
  })
})

describe("renderEmail", () => {
  it("refuses an unknown template", () => {
    expect(() => renderEmail("nope", order(), context)).toThrow()
  })
})

describe("toOrderEmailData", () => {
  it("turns an order from Query into email data", () => {
    const data = toOrderEmailData({
      id: "order_1",
      display_id: 7,
      item_subtotal: "40",
      item_total: 40,
      discount_total: 0,
      shipping_total: { valueOf: () => 9 },
      // Lowered by refunds, so not what the customer paid.
      total: 0,
      items: [
        {
          product_title: "Suya Beef",
          variant_title: "Default variant",
          quantity: 2,
          total: 40,
        },
      ],
      shipping_methods: [{ name: "DPD Next Day" }],
      shipping_address: {
        first_name: "Ada",
        last_name: "Lovelace",
        address_1: "1 Test Street",
        address_2: "",
        city: "London",
        postal_code: "sw1a 1aa",
        country_code: "GB",
      },
      dispatch_booking: { dispatch_date: "2026-12-17" },
    })

    expect(data.country_code).toBe("gb")
    expect(data.items[0]).toEqual({
      title: "Suya Beef",
      variant: null,
      quantity: 2,
      total: 40,
    })
    expect(data.item_subtotal).toBe(40)
    expect(data.shipping_total).toBe(9)
    expect(data.total).toBe(49)
    expect(data.address).toEqual([
      "Ada Lovelace",
      "1 Test Street",
      "London",
      "SW1A 1AA",
    ])
    expect(data.dispatch_date).toBe("2026-12-17")
  })
})

describe("layout", () => {
  it("shows the shop's logo, with its name if images are off", () => {
    const { html } = renderEmail(EMAIL_TEMPLATES.ORDER_CONFIRMATION, order(), context)
    expect(html).toContain('src="https://shop.example/brand/logo-colour.png"')
    expect(html).toContain('alt="The Hunters&#39; Grill"')
  })
})

describe("password reset", () => {
  it("links to the reset page with the token, and says how long it lasts", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.PASSWORD_RESET,
      { token: "abc.d+f/g" },
      context
    )
    const link = "https://shop.example/gb/reset-password?token=abc.d%2Bf%2Fg"
    expect(email.html).toContain(`href="${link}"`)
    expect(email.text).toContain(link)
    expect(email.text).toContain("15 minutes")
  })
})
