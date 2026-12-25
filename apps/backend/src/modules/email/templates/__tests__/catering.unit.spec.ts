import { describe, expect, it } from "@jest/globals"
import { EMAIL_TEMPLATES, renderEmail } from ".."
import type { CateringEmailData } from ".."

const context = { storefrontUrl: "https://shop.example" }
const data = (overrides: Partial<CateringEmailData> = {}): CateringEmailData => ({
  display_id: 12,
  first_name: "Ada",
  event_type: "Wedding",
  event_date: "2027-03-20",
  guests: 80,
  location: "Leeds",
  quote_total: 1000,
  deposit: 250,
  quote_message: "Suya for 80\nTwo chefs",
  refundable_until: "2027-03-06",
  balance_due_on: "2027-03-05",
  quote_url: "https://shop.example/gb/catering/quote/abc",
  ...overrides,
})

describe("catering quote", () => {
  it("has the price, deposit, refund date and link", () => {
    const email = renderEmail(EMAIL_TEMPLATES.CATERING_QUOTE, data(), context)
    for (const part of [email.html, email.text]) {
      for (const text of ["£1,000.00", "£250.00", "£750.00", "Saturday 6 March 2027", "due by Friday 5 March 2027", "https://shop.example/gb/catering/quote/abc"]) {
        expect(part).toContain(text)
      }
    }
    expect(email.html).toContain("Suya for 80<br>Two chefs")
  })

  it("says so when the deposit can't be refunded", () => {
    const email = renderEmail(
      EMAIL_TEMPLATES.CATERING_QUOTE,
      data({ refundable_until: null }),
      context
    )
    expect(email.text).toContain("can't be refunded")
  })

  it("asks for everything when the event is soon", () => {
    const soon = { balance_due_on: null, refundable_until: null }
    const split = renderEmail(EMAIL_TEMPLATES.CATERING_QUOTE, data(soon), context)
    expect(split.text).toContain("£750.00 is due straight away")

    const full = renderEmail(EMAIL_TEMPLATES.CATERING_QUOTE, data({ ...soon, deposit: 1000 }), context)
    expect(full.text).toContain("pay the full £1,000.00")
    expect(full.text).not.toMatch(/£0|remaining|deposit/i)
  })

  it("escapes what people typed", () => {
    const { html } = renderEmail(
      EMAIL_TEMPLATES.CATERING_QUOTE,
      data({ first_name: "<b>A</b>", location: "<img>", quote_message: "<script>" }),
      context
    )
    expect(html).not.toMatch(/<b>A|<img>|<script>/)
  })
})

describe("catering deposit", () => {
  it("is a receipt with what's left to pay", () => {
    const email = renderEmail(EMAIL_TEMPLATES.CATERING_DEPOSIT, data(), context)
    expect(email.subject).toContain("Saturday 20 March 2027")
    expect(email.text).toContain("Deposit paid: £250.00")
    expect(email.text).toContain("Left to pay: £750.00 of £1,000.00")
    expect(email.text).toContain("due by Friday 5 March 2027")
  })

  it("has nothing left to pay when it was paid in full", () => {
    const { text, subject } = renderEmail(
      EMAIL_TEMPLATES.CATERING_DEPOSIT,
      data({ deposit: 1000, balance_due_on: null }),
      context
    )
    expect(subject).toContain("Payment received")
    expect(text).toContain("Paid in full: £1,000.00")
    expect(text).not.toMatch(/£0|remaining|Left to pay/)
  })
})
