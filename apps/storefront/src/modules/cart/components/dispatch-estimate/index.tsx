import { ShopRules } from "@lib/data/shop-rules"
import { formatDispatchDate } from "@lib/util/dispatch"

/** The day an order placed now would leave the kitchen. */
const DispatchEstimate = ({ rules }: { rules: ShopRules | null }) => {
  if (!rules) {
    return null
  }

  return (
    <p className="text-sm text-ui-fg-subtle" data-testid="dispatch-estimate">
      {rules.next_dispatch_date ? (
        <>
          Order now and we&apos;ll send it on{" "}
          <strong className="text-ui-fg-base">
            {formatDispatchDate(rules.next_dispatch_date)}
          </strong>{" "}
          with DPD&apos;s next-day service.
        </>
      ) : (
        "We're fully booked at the moment. Please message us on WhatsApp for the next available date."
      )}
    </p>
  )
}

export default DispatchEstimate
