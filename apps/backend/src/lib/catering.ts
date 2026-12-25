/**
 * Event catering: the customer sends an enquiry, staff send a quote, and the
 * customer pays a deposit online. Money is in whole pence throughout, which is
 * what Stripe uses.
 */
export const CATERING_EVENT_TYPES = {
  wedding: "Wedding",
  birthday: "Birthday",
  private_party: "Private party",
  celebration: "Celebration",
  corporate: "Corporate event",
  other: "Something else",
} as const

export type CateringEventType = keyof typeof CATERING_EVENT_TYPES

export const CATERING_EVENT_TYPE_KEYS = Object.keys(CATERING_EVENT_TYPES) as [
  CateringEventType,
  ...CateringEventType[],
]

export const eventTypeLabel = (type: string): string =>
  CATERING_EVENT_TYPES[type as CateringEventType] ?? type

/**
 * new: waiting for a quote. quoted: the customer can pay the deposit.
 * deposit_paid: booked. closed: declined, cancelled or gone quiet.
 */
export const CATERING_STATUSES = ["new", "quoted", "deposit_paid", "closed"] as const
export type CateringStatus = (typeof CATERING_STATUSES)[number]

export const CATERING_EVENTS = {
  ENQUIRY_CREATED: "catering.enquiry_created",
  QUOTE_SENT: "catering.quote_sent",
  DEPOSIT_PAID: "catering.deposit_paid",
} as const

export type CateringSettings = {
  /** Suggested deposit, as a share of the quote. Staff can change it per quote. */
  deposit_percent: number
  /** The deposit is refundable up to this many days before the event. */
  refund_days: number
  /** The rest is due this many days before the event. */
  balance_days: number
}

/** Used until the business saves its own in the admin. */
export const DEFAULT_CATERING_SETTINGS: CateringSettings = {
  deposit_percent: 50,
  refund_days: 14,
  balance_days: 14,
}

/** Small amounts cost more in card fees than they're worth, and Stripe has its own minimum. */
export const MIN_DEPOSIT_PENCE = 100

/** Today in the UK, as YYYY-MM-DD. */
export const ukToday = (now = new Date()): string =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(now)

/** Moves a YYYY-MM-DD date by a number of days. */
export const addDays = (date: string, days: number): string => {
  const moved = new Date(`${date}T12:00:00Z`)
  moved.setUTCDate(moved.getUTCDate() + days)
  return moved.toISOString().slice(0, 10)
}

/** Whether a YYYY-MM-DD date exists, so 2027-02-30 is refused. */
export const isRealDate = (date: string): boolean =>
  /^\d{4}-\d{2}-\d{2}$/.test(date) &&
  !Number.isNaN(Date.parse(`${date}T12:00:00Z`)) &&
  addDays(date, 0) === date

/** The last day the deposit can be refunded, or null if that has already passed. */
export const refundableUntil = (
  eventDate: string,
  refundDays: number,
  today: string
): string | null => {
  const last = addDays(eventDate, -refundDays)
  return last >= today ? last : null
}

/**
 * The day the rest of the quote is due, or null if that day had already come
 * when the quote was sent, so everything is due straight away.
 */
export const balanceDueOn = (
  eventDate: string,
  balanceDays: number,
  quotedOn: string
): string | null => {
  const due = addDays(eventDate, -balanceDays)
  return due > quotedOn ? due : null
}

/** balanceDueOn for a saved quote. */
export const enquiryBalanceDueOn = (enquiry: {
  event_date: string
  balance_days: number | null
  quoted_at: Date | string | null
}): string | null =>
  balanceDueOn(
    enquiry.event_date,
    enquiry.balance_days ?? DEFAULT_CATERING_SETTINGS.balance_days,
    ukToday(enquiry.quoted_at ? new Date(enquiry.quoted_at) : new Date())
  )

/** Why a quote can't be sent as it is, or null. */
export const quoteProblem = (quote: {
  total_pence: number
  deposit_pence: number
}): string | null => {
  if (quote.deposit_pence < MIN_DEPOSIT_PENCE) {
    return "The deposit must be at least £1."
  }
  if (quote.deposit_pence > quote.total_pence) {
    return "The deposit can't be more than the quote."
  }
  return null
}

/** Why the deposit can't be paid now, or null. Shown to the customer. */
export const depositProblem = (
  enquiry: { status: string; event_date: string; deposit_pence: number | null },
  today: string
): string | null => {
  if (enquiry.status === "deposit_paid") {
    return "The deposit for this event has already been paid."
  }
  if (enquiry.status !== "quoted" || !enquiry.deposit_pence) {
    return "This quote is no longer open. Please get in touch and we'll help."
  }
  if (enquiry.event_date < today) {
    return "The date of this event has passed. Please get in touch and we'll help."
  }
  return null
}
