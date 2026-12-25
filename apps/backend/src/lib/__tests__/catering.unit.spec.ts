import { describe, expect, it } from "@jest/globals"
import {
  addDays,
  balanceDueOn,
  depositProblem,
  enquiryBalanceDueOn,
  isRealDate,
  quoteProblem,
  refundableUntil,
  ukToday,
} from "../catering"

describe("dates", () => {
  it("uses the UK's day, not UTC's, in summer", () => {
    expect(ukToday(new Date("2027-06-30T23:30:00Z"))).toBe("2027-07-01")
    expect(ukToday(new Date("2027-01-31T23:30:00Z"))).toBe("2027-01-31")
  })

  it("moves across months and clock changes", () => {
    expect(addDays("2027-03-06", -14)).toBe("2027-02-20")
    expect(addDays("2027-03-27", 2)).toBe("2027-03-29")
  })

  it("refuses dates that don't exist", () => {
    expect(isRealDate("2028-02-29")).toBe(true)
    for (const date of ["2027-02-30", "2027-13-01", "06/03/2027", ""]) {
      expect(isRealDate(date)).toBe(false)
    }
  })
})

describe("refundableUntil", () => {
  it("counts back from the event, including the last day itself", () => {
    expect(refundableUntil("2027-03-20", 14, "2027-03-06")).toBe("2027-03-06")
  })

  it("is null once that day has passed", () => {
    expect(refundableUntil("2027-03-20", 14, "2027-03-07")).toBeNull()
  })
})

describe("balanceDueOn", () => {
  it("is two weeks before the event", () => {
    expect(balanceDueOn("2027-03-20", 14, "2027-03-05")).toBe("2027-03-06")
  })

  it("is null when that day had come by the time of the quote", () => {
    expect(balanceDueOn("2027-03-20", 14, "2027-03-06")).toBeNull()
  })

  it("keeps the date of a saved quote after it passes", () => {
    const enquiry = { event_date: "2027-03-20", balance_days: 14 }
    expect(enquiryBalanceDueOn({ ...enquiry, quoted_at: "2027-01-10T10:00:00Z" })).toBe("2027-03-06")
    expect(enquiryBalanceDueOn({ ...enquiry, quoted_at: "2027-03-10T10:00:00Z" })).toBeNull()
  })
})

describe("quoteProblem", () => {
  it("accepts a deposit up to the whole quote", () => {
    expect(quoteProblem({ total_pence: 100000, deposit_pence: 25000 })).toBeNull()
    expect(quoteProblem({ total_pence: 5000, deposit_pence: 5000 })).toBeNull()
  })

  it("refuses a deposit that is too small or more than the quote", () => {
    expect(quoteProblem({ total_pence: 5000, deposit_pence: 99 })).toContain("£1")
    expect(quoteProblem({ total_pence: 5000, deposit_pence: 5001 })).toContain("more than")
  })
})

describe("depositProblem", () => {
  const quoted = { status: "quoted", event_date: "2027-03-20", deposit_pence: 25000 }

  it("allows a quoted event up to the day itself", () => {
    expect(depositProblem(quoted, "2027-03-20")).toBeNull()
  })

  it("refuses paid, closed, unquoted and past events", () => {
    expect(depositProblem({ ...quoted, status: "deposit_paid" }, "2027-01-01")).toContain("already")
    expect(depositProblem({ ...quoted, status: "closed" }, "2027-01-01")).toContain("no longer")
    expect(depositProblem({ ...quoted, status: "new" }, "2027-01-01")).toContain("no longer")
    expect(depositProblem(quoted, "2027-03-21")).toContain("passed")
  })
})
