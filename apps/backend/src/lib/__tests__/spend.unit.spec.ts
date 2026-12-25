import { describe, expect, it } from "@jest/globals"
import { spendYear, totalSpend, yearRange } from "../spend"

const order = (id: string, amounts: number[], extra = {}) => ({
  id,
  status: "pending",
  transactions: amounts.map((amount) => ({ amount })),
  ...extra,
})
const none = new Set<string>()

describe("spendYear", () => {
  it("changes at midnight on 1 January", () => {
    expect(spendYear("2027-12-31T23:59:59Z")).toBe(2027)
    expect(spendYear("2028-01-01T00:00:00Z")).toBe(2028)
  })

  it("matches the range used to find orders", () => {
    const { $gte, $lt } = yearRange(2027)
    expect(spendYear($gte)).toBe(2027)
    expect(spendYear(new Date($lt.getTime() - 1))).toBe(2027)
  })
})

describe("totalSpend", () => {
  it("adds up payments less refunds, to the penny", () => {
    const orders = [order("a", [39.1, -10.05]), order("b", [54.2])]
    expect(totalSpend(orders, none)).toEqual({ spent_pence: 8325, order_count: 2 })
  })

  it("leaves out unpaid, refunded, cancelled and draft orders", () => {
    const orders = [
      order("unpaid", []),
      order("refunded", [54, -54]),
      order("cancelled", [54], { status: "canceled" }),
      order("draft", [54], { is_draft_order: true }),
    ]
    expect(totalSpend(orders, none)).toEqual({ spent_pence: 0, order_count: 0 })
  })

  it("leaves out guest orders claimed later", () => {
    const orders = [order("guest", [54]), order("own", [39])]
    expect(totalSpend(orders, new Set(["guest"]))).toEqual({ spent_pence: 3900, order_count: 1 })
  })
})
