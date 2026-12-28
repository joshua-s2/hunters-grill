import { getShopRules } from "@lib/data/shop-rules"
import { formatWeekdays } from "@lib/util/dispatch"
import { convertToLocale } from "@lib/util/money"
import { getRegionPolicies } from "@lib/util/store-policies"
import { HttpTypes } from "@medusajs/types"

/** The minimum order, delivery price and dispatch days set in Medusa Admin. */
export default async function DeliveryFacts({
  region,
}: {
  region: HttpTypes.StoreRegion
}) {
  const rules = await getShopRules()
  const policies = getRegionPolicies(region)

  const money = (amount: number) =>
    convertToLocale({
      amount,
      currency_code: region.currency_code,
      minimumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    })

  const facts = [
    policies && {
      value: money(policies.shippingRate),
      label: "Flat delivery charge with DPD",
    },
    rules && {
      value: money(rules.min_order_amount),
      label: "Minimum order, before delivery",
    },
    rules && {
      value: formatWeekdays(rules.dispatch_weekdays),
      label: "Dispatch days",
    },
  ].filter((fact) => !!fact)

  if (!facts.length) {
    return null
  }

  return (
    <dl className="mt-10 grid gap-3.5 small:grid-cols-3">
      {facts.map(({ value, label }) => (
        <div
          key={label}
          className="flex flex-col-reverse rounded-2xl border border-ui-border-base bg-white p-5 text-center"
        >
          <dt className="text-sm font-semibold text-ui-fg-subtle">{label}</dt>
          <dd className="mb-1 font-display text-2xl text-brand-gold">{value}</dd>
        </div>
      ))}
    </dl>
  )
}
