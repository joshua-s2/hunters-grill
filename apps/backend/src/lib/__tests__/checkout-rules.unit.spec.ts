import { describe, expect, it } from "@jest/globals"
import {
  DEFAULT_SHOP_RULES,
  ShopRules,
  candidateDispatchDates,
  deliveryProblem,
  isPostcodeExcluded,
  isValidRule,
  itemValueBeforeDiscounts,
  parseOutwardCode,
  pickDispatchDate,
  ukParts,
  weekdayOf,
} from "../checkout-rules"

const rules = (overrides: Partial<ShopRules> = {}): ShopRules => ({
  ...DEFAULT_SHOP_RULES,
  ...overrides,
})

describe("parseOutwardCode", () => {
  it("splits full postcodes and outward codes", () => {
    expect(parseOutwardCode("IV41 8AB")).toEqual({ outward: "IV41", area: "IV", district: 41 })
    expect(parseOutwardCode("sw1a1aa")).toEqual({ outward: "SW1A", area: "SW", district: 1 })
    expect(parseOutwardCode("G83")).toEqual({ outward: "G83", area: "G", district: 83 })
  })

  it("rejects things that are not UK postcodes", () => {
    expect(parseOutwardCode("12345")).toBeNull()
    expect(parseOutwardCode("")).toBeNull()
  })
})

describe("isPostcodeExcluded with the default rules", () => {
  const excluded = (pc: string) => isPostcodeExcluded(pc, DEFAULT_SHOP_RULES.excluded_postcodes)

  it("delivers to mainland England, Wales and central Scotland", () => {
    for (const pc of ["SW1A 1AA", "M1 1AE", "CF10 1EP", "G1 1XQ", "EH1 1YZ", "AB10 1AB", "TR1 2AA", "PA19 1AA"]) {
      expect(excluded(pc)).toBe(false)
    }
  })

  it("excludes Northern Ireland, Crown Dependencies and Scilly", () => {
    for (const pc of ["BT1 1AA", "IM1 1AA", "JE2 3AB", "GY1 1AA", "TR21 0LW"]) {
      expect(excluded(pc)).toBe(true)
    }
  })

  it("excludes Highlands and Islands districts, not their neighbours", () => {
    expect(excluded("IV41 8AB")).toBe(true)
    expect(excluded("IV2 3AB")).toBe(true)
    expect(excluded("HS1 2AA")).toBe(true)
    expect(excluded("ZE1 0AA")).toBe(true)
    expect(excluded("G83 8AA")).toBe(true)
    expect(excluded("PA20 9AA")).toBe(true)
    expect(excluded("KW15 1AA")).toBe(true)
    expect(excluded("AB31 4AA")).toBe(true)
    expect(excluded("G8 1AA")).toBe(false)
    expect(excluded("AB30 1AA")).toBe(false)
  })

  it("excludes postcodes it cannot read", () => {
    expect(excluded("not a postcode")).toBe(true)
  })
})

describe("deliveryProblem", () => {
  const problem = (postal_code?: string | null, country_code?: string) =>
    deliveryProblem({ postal_code, country_code }, DEFAULT_SHOP_RULES.excluded_postcodes)

  it("accepts full mainland postcodes", () => {
    for (const pc of ["sw1a 1aa", "M11AE", "CF10 1EP", "w1a 0ax"]) {
      expect(problem(pc, "gb")).toBeNull()
    }
  })

  it("needs the full postcode, except for the early check", () => {
    const excluded = DEFAULT_SHOP_RULES.excluded_postcodes
    const early = (postal_code: string) =>
      deliveryProblem({ postal_code }, excluded, { allowPartial: true })

    expect(problem("sw1a", "gb")).toContain("enter your full postcode")
    expect(problem("M1")).toContain("enter your full postcode")
    expect(early("M1")).toBeNull()
    expect(early("BT1")).toContain("can't deliver to BT1")
  })

  it("says a place is outside the delivery area", () => {
    expect(problem("BT1 1AA", "gb")).toContain("can't deliver to BT1 1AA")
    expect(problem("75001", "fr")).toContain("can't deliver to 75001")
  })

  it("treats a postcode it can't read as a typo, not an excluded place", () => {
    expect(problem("SWIA 1AA", "gb")).toContain("couldn't read the postcode SWIA 1AA")
    expect(problem("hello")).toContain("couldn't read")
  })

  it("asks for a missing postcode", () => {
    expect(problem("  ", "gb")).toBe("Please add a delivery postcode.")
    expect(problem(undefined)).toBe("Please add a delivery postcode.")
  })
})

describe("isValidRule", () => {
  it("accepts areas, districts and ranges within one area", () => {
    expect(isValidRule("BT")).toBe(true)
    expect(isValidRule("pa20")).toBe(true)
    expect(isValidRule("IV41-IV49")).toBe(true)
    expect(isValidRule("IV41-49")).toBe(true)
  })

  it("rejects ranges across areas and junk", () => {
    expect(isValidRule("IV41-PA49")).toBe(false)
    expect(isValidRule("BT1A")).toBe(false)
    expect(isValidRule("")).toBe(false)
  })
})

describe("ukParts", () => {
  it("uses GMT in winter and BST in summer", () => {
    expect(ukParts(new Date("2027-01-04T11:30:00Z"))).toEqual({ date: "2027-01-04", weekday: "mon", hour: 11 })
    expect(ukParts(new Date("2027-06-07T11:30:00Z"))).toEqual({ date: "2027-06-07", weekday: "mon", hour: 12 })
    expect(ukParts(new Date("2027-06-07T23:30:00Z")).date).toBe("2027-06-08")
  })
})

describe("weekdayOf", () => {
  it("knows the launch date is a Monday", () => {
    expect(weekdayOf("2027-02-01")).toBe("mon")
    expect(weekdayOf("2027-01-08")).toBe("fri")
  })
})

describe("candidateDispatchDates", () => {
  const first = (iso: string, r: ShopRules = rules({ lead_days: 1 })) => candidateDispatchDates(new Date(iso), r)[0]

  it("by default sends orders the same day before 12pm, Monday to Friday", () => {
    expect(first("2027-02-01T11:59:00Z", rules())).toBe("2027-02-01")
    expect(first("2027-02-01T12:00:00Z", rules())).toBe("2027-02-02")
    expect(first("2027-02-04T12:00:00Z", rules())).toBe("2027-02-05")
    expect(first("2027-02-05T11:59:00Z", rules())).toBe("2027-02-05")
    expect(first("2027-02-05T12:00:00Z", rules())).toBe("2027-02-08")
  })

  it("dispatches the next day when ordered before the cut-off", () => {
    expect(first("2027-01-04T10:00:00Z")).toBe("2027-01-05")
  })

  it("adds a day when ordered after the cut-off", () => {
    expect(first("2027-01-04T14:00:00Z")).toBe("2027-01-06")
  })

  it("applies the cut-off in UK time during BST", () => {
    // 11:30 UTC is 12:30 BST, so after the cut-off.
    expect(first("2027-06-07T11:30:00Z")).toBe("2027-06-09")
  })

  it("skips non-dispatch days: Thursday afternoon and Friday move to Monday", () => {
    expect(first("2027-01-07T13:00:00Z")).toBe("2027-01-11")
    expect(first("2027-01-08T09:00:00Z")).toBe("2027-01-11")
  })

  it("skips closed dates", () => {
    expect(first("2027-01-04T10:00:00Z", rules({ lead_days: 1, closed_dates: ["2027-01-05"] }))).toBe("2027-01-06")
  })

  it("only returns dispatch weekdays inside the horizon", () => {
    const dates = candidateDispatchDates(new Date("2027-01-04T10:00:00Z"), rules({ lead_days: 1, booking_horizon_days: 7 }))
    expect(dates).toEqual(["2027-01-05", "2027-01-06", "2027-01-07", "2027-01-08", "2027-01-11", "2027-01-12"])
  })
})

describe("pickDispatchDate", () => {
  it("moves to the next dispatch day once a day is full", () => {
    const candidates = ["2027-01-05", "2027-01-06"]
    expect(pickDispatchDate(candidates, {}, 100)).toBe("2027-01-05")
    expect(pickDispatchDate(candidates, { "2027-01-05": 99 }, 100)).toBe("2027-01-05")
    expect(pickDispatchDate(candidates, { "2027-01-05": 100 }, 100)).toBe("2027-01-06")
  })

  it("never fills up without a cap", () => {
    expect(pickDispatchDate(["2027-01-05"], { "2027-01-05": 5000 }, null)).toBe("2027-01-05")
    expect(pickDispatchDate([], {}, null)).toBeNull()
  })

  it("returns null when every day in the horizon is full", () => {
    expect(pickDispatchDate(["2027-01-05"], { "2027-01-05": 100 }, 100)).toBeNull()
  })
})

describe("itemValueBeforeDiscounts", () => {
  it("reads numeric totals", () => {
    expect(itemValueBeforeDiscounts({ original_item_total: 29.99 })).toBe(29.99)
    expect(itemValueBeforeDiscounts({})).toBe(0)
  })
})
