import { MathBN } from "@medusajs/framework/utils"

/**
 * Checkout rules for The Hunters' Grill, as plain functions so they can be
 * unit tested without a database. The values live in the shop_rules module and
 * are editable by the business; DEFAULT_SHOP_RULES is used until then.
 */

export const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"] as const
export type Weekday = (typeof WEEKDAYS)[number]

export type ShopRules = {
  /** Minimum value of items after discounts, excluding delivery, in GBP. */
  min_order_amount: number
  /**
   * Postcodes we do not deliver to. Each entry is a postcode area ("BT"),
   * a single district ("PA20") or a district range in one area ("IV41-IV49").
   */
  excluded_postcodes: string[]
  /** Days DPD collects from the kitchen. */
  dispatch_weekdays: Weekday[]
  /** Orders placed before this hour (UK time) count as placed that day. */
  cutoff_hour: number
  /** Days needed to make an order before it can be dispatched. */
  lead_days: number
  /** Maximum orders dispatched on one day. Later orders move to the next dispatch day. */
  daily_order_cap: number
  /** Dates (YYYY-MM-DD) with no dispatch: holidays, closures. */
  closed_dates: string[]
  /** How far ahead to look for a dispatch day before refusing the order. */
  booking_horizon_days: number
}

/**
 * Defaults agreed in the technical plan, pending the business's answers.
 * Excluded postcodes: Northern Ireland, Isle of Man, Channel Islands, Isles of
 * Scilly, and the Scottish Highlands and Islands ranges couriers surcharge.
 * Check against the DPD account's rate card before launch.
 */
export const DEFAULT_SHOP_RULES: ShopRules = {
  min_order_amount: 30,
  excluded_postcodes: [
    // Outside mainland Great Britain
    "BT", "IM", "JE", "GY", "TR21-TR25",
    // Scottish islands
    "HS", "ZE", "KW15-KW17", "IV41-IV51", "IV55-IV56", "KA27-KA28",
    "PA20", "PA41-PA49", "PA60-PA78", "PH42-PH44",
    // Scottish Highlands
    "AB31-AB38", "AB44-AB56", "FK17-FK99", "G83", "IV1-IV28", "IV30-IV40",
    "IV52-IV54", "IV63", "KW1-KW14", "PA21-PA40", "PH4-PH41", "PH49-PH50",
  ],
  dispatch_weekdays: ["mon", "tue", "wed", "thu"],
  cutoff_hour: 12,
  lead_days: 1,
  daily_order_cap: 100,
  closed_dates: [],
  booking_horizon_days: 21,
}

export type OutwardCode = {
  outward: string
  area: string
  district: number
}

export function normalizePostcode(raw: string): string {
  return raw.toUpperCase().replace(/[^A-Z0-9]/g, "")
}

/**
 * Splits a UK postcode into area and district. Accepts the full postcode
 * ("IV41 8AB") or just the outward code ("IV41"). Returns null if it does not
 * look like a UK postcode.
 */
export function parseOutwardCode(raw: string): OutwardCode | null {
  const pc = normalizePostcode(raw)
  // A full postcode ends with a 3-character inward code: digit + 2 letters.
  const outward = /^[A-Z]{1,2}\d[A-Z\d]?\d[A-Z]{2}$/.test(pc) ? pc.slice(0, -3) : pc
  const match = /^([A-Z]{1,2})(\d{1,2})[A-Z]?$/.exec(outward)
  if (!match) {
    return null
  }
  return { outward, area: match[1], district: Number(match[2]) }
}

function matchesRule(code: OutwardCode, rule: string): boolean {
  const r = rule.toUpperCase().replace(/\s/g, "")
  if (/^[A-Z]{1,2}$/.test(r)) {
    return code.area === r
  }
  const range = /^([A-Z]{1,2})(\d{1,2})-([A-Z]{1,2})?(\d{1,2})$/.exec(r)
  if (range) {
    const [, area, from, toArea, to] = range
    if (toArea && toArea !== area) {
      return false
    }
    return code.area === area && code.district >= Number(from) && code.district <= Number(to)
  }
  const single = /^([A-Z]{1,2})(\d{1,2})$/.exec(r)
  if (single) {
    return code.area === single[1] && code.district === Number(single[2])
  }
  return false
}

export function isValidRule(rule: string): boolean {
  const r = rule.toUpperCase().replace(/\s/g, "")
  return (
    /^[A-Z]{1,2}$/.test(r) ||
    /^[A-Z]{1,2}\d{1,2}$/.test(r) ||
    /^([A-Z]{1,2})\d{1,2}-(\1)?\d{1,2}$/.test(r)
  )
}

/** True when we do not deliver to this postcode. Unparseable postcodes are excluded. */
export function isPostcodeExcluded(raw: string, rules: string[]): boolean {
  const code = parseOutwardCode(raw)
  if (!code) {
    return true
  }
  return rules.some((rule) => matchesRule(code, rule))
}

/** Date (YYYY-MM-DD), ISO weekday and hour of an instant in UK time. */
export function ukParts(instant: Date): { date: string; weekday: Weekday; hour: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(instant)
  const get = (type: string) => parts.find((p) => p.type === type)!.value
  const date = `${get("year")}-${get("month")}-${get("day")}`
  return { date, weekday: weekdayOf(date), hour: Number(get("hour")) }
}

export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

export function weekdayOf(date: string): Weekday {
  // getUTCDay: 0 = Sunday. WEEKDAYS starts on Monday.
  const day = new Date(`${date}T00:00:00Z`).getUTCDay()
  return WEEKDAYS.at((day + 6) % 7)!
}

/**
 * Dispatch days an order placed at `now` could go out on, earliest first,
 * ignoring capacity: after the lead time, on a dispatch weekday, not closed.
 */
export function candidateDispatchDates(now: Date, rules: ShopRules): string[] {
  const { date, hour } = ukParts(now)
  const placedOn = hour < rules.cutoff_hour ? date : addDays(date, 1)
  const earliest = addDays(placedOn, rules.lead_days)
  const closed = new Set(rules.closed_dates)
  const dispatchDays = new Set(rules.dispatch_weekdays)

  const dates: string[] = []
  for (let i = 0; i <= rules.booking_horizon_days; i++) {
    const candidate = addDays(earliest, i)
    if (dispatchDays.has(weekdayOf(candidate)) && !closed.has(candidate)) {
      dates.push(candidate)
    }
  }
  return dates
}

/** First candidate date with room under the daily cap, or null if all are full. */
export function pickDispatchDate(
  candidates: string[],
  bookedByDate: Record<string, number>,
  cap: number
): string | null {
  return candidates.find((d) => (bookedByDate[d] ?? 0) < cap) ?? null
}

/** Item value after discounts, excluding delivery. Tax is 0% while not VAT registered. */
export function itemValueAfterDiscounts(cart: { item_total?: unknown }): number {
  // Totals may arrive as numbers or BigNumber objects depending on the caller.
  return MathBN.convert((cart.item_total ?? 0) as number).toNumber()
}

export function formatGbp(amount: number): string {
  return new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(amount)
}
