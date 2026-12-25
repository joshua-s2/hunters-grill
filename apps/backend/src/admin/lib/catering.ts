// Mirrors src/lib/catering.ts (not imported: the admin is built separately
// from the server code).
export type CateringStatus = "new" | "quoted" | "deposit_paid" | "closed"

export type CateringSettings = {
  deposit_percent: number
  refund_days: number
  /** The rest is due this many days before the event. */
  balance_days: number
}

export type CateringListItem = {
  id: string
  display_id: number
  status: CateringStatus
  name: string
  event_type: string
  event_date: string
  guests: number
  quote_pence: number | null
  created_at: string
}

export type CateringEnquiry = CateringListItem & {
  email: string
  phone: string | null
  location: string
  message: string | null
  deposit_pence: number | null
  quote_message: string | null
  refund_days: number | null
  /** Null when the rest is due straight away. */
  balance_due_on: string | null
  quoted_at: string | null
  stripe_payment_intent_id: string | null
  deposit_paid_pence: number | null
  deposit_paid_at: string | null
  quote_url: string | null
}

export const STATUS: Record<
  CateringStatus,
  { text: string; color: "blue" | "orange" | "green" | "grey" }
> = {
  new: { text: "Needs a quote", color: "blue" },
  quoted: { text: "Waiting for deposit", color: "orange" },
  deposit_paid: { text: "Booked", color: "green" },
  closed: { text: "Closed", color: "grey" },
}

const EVENT_TYPES: Record<string, string> = {
  wedding: "Wedding",
  birthday: "Birthday",
  private_party: "Private party",
  celebration: "Celebration",
  corporate: "Corporate event",
  other: "Something else",
}
export const eventTypeLabel = (type: string) => EVENT_TYPES[type] ?? type

export const formatPence = (pence: number) =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(pence / 100)

/** What someone typed in a pounds field, in pence. Null if it isn't an amount. */
export const poundsToPence = (pounds: string): number | null => {
  const text = pounds.trim().replace(/^£/, "").replace(/,/g, "")
  if (!/^\d+(\.\d{1,2})?$/.test(text)) {
    return null
  }
  return Math.round(Number(text) * 100)
}

export const penceToPounds = (pence: number) => (pence / 100).toFixed(2)

/** Whether the rest of a quote sent today would be due straight away. */
export const isBalanceDueNow = (eventDate: string, balanceDays: number, now = new Date()) => {
  const today = new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now)
  const due = new Date(`${eventDate}T12:00:00Z`)
  due.setUTCDate(due.getUTCDate() - balanceDays)
  return due.toISOString().slice(0, 10) <= today
}

/** The suggested deposit, rounded to a whole pound. */
export const suggestDeposit = (totalPence: number, percent: number) =>
  Math.min(totalPence, Math.max(100, Math.round((totalPence * percent) / 10000) * 100))

export const formatDay = (date: string) =>
  new Date(`${date.slice(0, 10)}T12:00:00Z`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "Europe/London",
  })
