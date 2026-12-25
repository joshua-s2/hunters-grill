import { describe, expect, it } from "@jest/globals"
import { isBalanceDueNow, poundsToPence, suggestDeposit } from "../catering"

describe("poundsToPence", () => {
  it("reads what staff type", () => {
    expect(poundsToPence("1250")).toBe(125000)
    expect(poundsToPence("£1,250.50")).toBe(125050)
    expect(poundsToPence(" 19.99 ")).toBe(1999)
  })

  it("refuses anything that isn't an amount", () => {
    for (const text of ["", "abc", "-5", "1.999", "1e3"]) {
      expect(poundsToPence(text)).toBeNull()
    }
  })
})

describe("isBalanceDueNow", () => {
  it("is true from the day the balance is due", () => {
    expect(isBalanceDueNow("2027-03-20", 14, new Date("2027-03-05T12:00:00Z"))).toBe(false)
    expect(isBalanceDueNow("2027-03-20", 14, new Date("2027-03-06T12:00:00Z"))).toBe(true)
  })
})

describe("suggestDeposit", () => {
  it("takes the percentage, to a whole pound", () => {
    expect(suggestDeposit(100000, 25)).toBe(25000)
    expect(suggestDeposit(99900, 25)).toBe(25000)
  })

  it("stays between £1 and the quote", () => {
    expect(suggestDeposit(200, 25)).toBe(100)
    expect(suggestDeposit(1050, 100)).toBe(1050)
  })
})
