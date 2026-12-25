import { describe, expect, it } from "@jest/globals"
import { renderPackingSlip } from "../render"
import type { PackingSlipData } from "../render"

const slip = (overrides: Partial<PackingSlipData> = {}) =>
  renderPackingSlip({
    display_id: 42,
    canceled: false,
    dispatch_date: "2026-12-17",
    address: ["Ada Obi", "1 High Street", "Leeds", "LS1 1AA"],
    phone: "07700 900000",
    order_note: null,
    items: [
      {
        title: "Beef suya",
        variant: "1kg",
        quantity: 2,
        allergens: {
          contains: ["peanuts", "gluten"],
          cereal_types: "wheat",
          nut_types: null,
          may_contain: ["sesame"],
        },
      },
    ],
    ...overrides,
  })

const item = { title: "Beef suya", variant: null, quantity: 1 }

describe("renderPackingSlip", () => {
  it("shows the order, address, dispatch day, items and allergens", () => {
    const html = slip()
    expect(html).toContain("Order #42")
    expect(html).toContain("Ada Obi<br>1 High Street<br>Leeds<br>LS1 1AA")
    expect(html).toContain("07700 900000")
    expect(html).toContain("Thursday 17 December")
    expect(html).toContain("<strong>Beef suya</strong> (1kg)")
    expect(html).toContain("Contains: Cereals containing gluten (wheat), Peanuts")
    expect(html).toContain("May contain: Sesame")
  })

  it("never presents missing allergen information as allergen-free", () => {
    const html = slip({ items: [{ ...item, allergens: null }] })
    expect(html).toContain("Allergens not recorded")
    expect(html).not.toContain("Contains none")
  })

  it("says so when a product has none of the 14 allergens", () => {
    const html = slip({
      items: [
        {
          ...item,
          allergens: { contains: [], cereal_types: null, nut_types: null, may_contain: [] },
        },
      ],
    })
    expect(html).toContain("Contains none of the 14 major allergens")
    expect(html).not.toContain("not recorded")
  })

  it("escapes text typed by the customer", () => {
    const html = slip({
      order_note: "<script>alert(1)</script>",
      address: ["<img src=x>"],
      phone: "<b>1</b>",
    })
    expect(html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;")
    expect(html).not.toMatch(/<script|<img|<b>/)
  })

  it("leaves the browser no margin to print the admin's address in", () => {
    expect(slip()).toContain("@page { size: A4; margin: 0; }")
  })

  it("shows the note only when there is one", () => {
    expect(slip()).not.toContain("Note from the customer")
    expect(slip({ order_note: "Ring the bell" })).toContain("Ring the bell")
  })

  it("warns when the order is cancelled", () => {
    expect(slip()).not.toContain("DO NOT SEND")
    expect(slip({ canceled: true })).toContain("CANCELLED: DO NOT SEND")
  })
})
