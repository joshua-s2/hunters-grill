/** Mirrors CATERING_EVENT_TYPES in apps/backend/src/lib/catering.ts. */
export const CATERING_EVENT_TYPES: [string, string][] = [
  ["wedding", "Wedding"],
  ["birthday", "Birthday"],
  ["private_party", "Private party"],
  ["celebration", "Celebration"],
  ["corporate", "Corporate event"],
  ["other", "Something else"],
]

export type CateringQuote = {
  display_id: number
  status: "quoted" | "deposit_paid" | "closed"
  event_type: string
  /** YYYY-MM-DD */
  event_date: string
  guests: number
  location: string
  message: string | null
  /** In pounds. */
  total: number
  deposit: number
  deposit_paid: boolean
  /** YYYY-MM-DD, or null when it's too close to the event for a refund. */
  refundable_until: string | null
  /** YYYY-MM-DD, or null when the rest is due straight away. */
  balance_due_on: string | null
  /** Why the deposit can't be paid, or null when it can. */
  problem: string | null
}

/** "2027-03-06" -> "Saturday 6 March 2027" */
export const formatEventDate = (date: string) =>
  new Date(`${date}T12:00:00Z`)
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      timeZone: "Europe/London",
    })
    .replace(",", "")
