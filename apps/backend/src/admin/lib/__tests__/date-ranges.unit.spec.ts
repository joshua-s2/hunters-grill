import { describe, expect, it } from "@jest/globals"
import { countDays, expandRange, groupDates } from "../date-ranges"

describe("expandRange", () => {
  it("includes both ends and crosses the year", () => {
    expect(expandRange("2026-12-30", "2027-01-02")).toEqual([
      "2026-12-30", "2026-12-31", "2027-01-01", "2027-01-02",
    ])
  })

  it("returns one day when both ends match, and none when reversed", () => {
    expect(expandRange("2027-01-05", "2027-01-05")).toEqual(["2027-01-05"])
    expect(expandRange("2027-01-05", "2027-01-04")).toEqual([])
  })

  it("does not skip or repeat a day when the clocks change", () => {
    expect(expandRange("2027-03-27", "2027-03-29")).toEqual(["2027-03-27", "2027-03-28", "2027-03-29"])
    expect(expandRange("2027-10-30", "2027-11-01")).toEqual(["2027-10-30", "2027-10-31", "2027-11-01"])
  })
})

describe("countDays", () => {
  it("counts both ends", () => {
    expect(countDays("2026-12-24", "2027-01-02")).toBe(10)
  })
})

describe("groupDates", () => {
  it("joins consecutive days and keeps separate ones apart", () => {
    expect(groupDates(["2027-01-01", "2026-12-31", "2027-04-02", "2026-12-31"])).toEqual([
      { from: "2026-12-31", to: "2027-01-01", days: 2 },
      { from: "2027-04-02", to: "2027-04-02", days: 1 },
    ])
    expect(groupDates([])).toEqual([])
  })
})
