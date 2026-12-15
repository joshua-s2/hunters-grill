/**
 * Closed dates are stored as single days (YYYY-MM-DD). These helpers let the
 * settings page add and show them as ranges.
 */

export type DateRange = { from: string; to: string; days: number }

/** Longest range that can be added at once, to catch a mistyped year. */
export const MAX_RANGE_DAYS = 366

const DAY_MS = 24 * 60 * 60 * 1000

const toTime = (date: string) => new Date(`${date}T00:00:00Z`).getTime()

/** Days from one date to another, counting both ends. Below 1 if `to` is before `from`. */
export const countDays = (from: string, to: string) =>
  Math.round((toTime(to) - toTime(from)) / DAY_MS) + 1

/** Every day from `from` to `to`, including both. */
export const expandRange = (from: string, to: string): string[] =>
  Array.from({ length: Math.max(0, countDays(from, to)) }, (_, i) =>
    new Date(toTime(from) + i * DAY_MS).toISOString().slice(0, 10)
  )

/** Sorts and de-duplicates days, then joins consecutive ones into ranges. */
export const groupDates = (dates: string[]): DateRange[] => {
  const ranges: DateRange[] = []
  for (const date of [...new Set(dates)].sort()) {
    const last = ranges.at(-1)
    if (last && countDays(last.to, date) === 2) {
      last.to = date
      last.days += 1
    } else {
      ranges.push({ from: date, to: date, days: 1 })
    }
  }
  return ranges
}
