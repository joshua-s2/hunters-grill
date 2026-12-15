import { getLiveShopRules } from "@lib/data/shop-rules"
import { formatDispatchDate, formatWeekdays } from "@lib/util/dispatch"

/** When an order would go out, from the rules set in Medusa Admin. */
export default async function DispatchNote() {
  const rules = await getLiveShopRules()

  if (!rules) {
    return null
  }

  return (
    <p
      className="mb-6 rounded-xl border border-brand-gold bg-brand-tint px-4 py-3 text-sm font-semibold text-brand-light"
      data-testid="dispatch-note"
    >
      {rules.next_dispatch_date
        ? `Order now for dispatch on ${formatDispatchDate(rules.next_dispatch_date)}. `
        : "We're fully booked at the moment. Message us on WhatsApp for the next available date. "}
      <span className="font-normal text-brand-cream">
        Made fresh, then frozen. Sent {formatWeekdays(rules.dispatch_weekdays)}{" "}
        with DPD.
      </span>
    </p>
  )
}
