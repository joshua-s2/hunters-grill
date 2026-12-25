const WEEKDAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
const NAMES = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
]

/** ["mon","tue","wed","thu"] -> "Monday to Thursday"; gaps are listed out. */
export const formatWeekdays = (days: string[]): string => {
  const indexes = WEEKDAYS.flatMap((day, i) => (days.includes(day) ? [i] : []))
  const names = indexes.map((i) => NAMES[i])
  const isRun = indexes.every((day, i) => i === 0 || day === indexes[i - 1] + 1)

  if (names.length > 2 && isRun) {
    return `${names[0]} to ${names[names.length - 1]}`
  }
  return names.length > 1
    ? `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`
    : names[0] ?? ""
}

/** "2026-12-16" -> "Wednesday 16 December" */
export const formatDispatchDate = (date: string): string =>
  new Date(`${date}T12:00:00Z`)
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Europe/London",
    })
    .replace(",", "")

/** 12 -> "12pm" */
export const formatHour = (hour: number): string =>
  `${hour % 12 || 12}${hour < 12 ? "am" : "pm"}`
