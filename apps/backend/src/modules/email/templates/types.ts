/**
 * What an order email needs, copied from the order when the email is queued.
 * It is stored with the notification, so the email can be sent again later
 * exactly as it was.
 */
export type OrderEmailData = {
  order_id: string
  display_id: number | string
  country_code: string
  first_name: string
  items: {
    title: string
    variant: string | null
    quantity: number
    total: number
  }[]
  item_subtotal: number
  discount_total: number
  shipping_total: number
  total: number
  shipping_method: string | null
  address: string[]
  /** YYYY-MM-DD, when known. */
  dispatch_date: string | null
  /** The customer's note to the kitchen. Missing on emails sent before notes existed. */
  order_note?: string | null
}

export type DispatchEmailData = OrderEmailData & {
  tracking: { number: string; url: string | null }[]
}

export type CancellationEmailData = OrderEmailData & {
  /** Refunded by cancelling. */
  refunded: number
  /** Refunded before the order was cancelled (already emailed about). */
  previously_refunded: number
  /** False when the card was only held, so nothing was ever taken. */
  charged: boolean
}

export type RefundEmailData = OrderEmailData & {
  refund_id: string
  /** This refund. */
  amount: number
  /** Every refund on the order so far, this one included. */
  total_refunded: number
}

export type PasswordResetEmailData = {
  /** Signed by Medusa: works once, for 15 minutes. */
  token: string
}

/** Money is in pounds. */
export type CateringEmailData = {
  display_id: number
  first_name: string
  event_type: string
  /** YYYY-MM-DD */
  event_date: string
  guests: number
  location: string
  quote_total: number
  deposit: number
  quote_message: string | null
  /** YYYY-MM-DD, or null when it's too close to the event for a refund. */
  refundable_until: string | null
  /** YYYY-MM-DD, or null when the rest is due straight away. */
  balance_due_on: string | null
  quote_url: string
}

export type RenderedEmail = {
  subject: string
  html: string
  text: string
}

/** Settings that come from the environment rather than the order. */
export type EmailContext = {
  /** e.g. https://thehuntersgrill.co.uk, without a trailing slash. */
  storefrontUrl: string
}
