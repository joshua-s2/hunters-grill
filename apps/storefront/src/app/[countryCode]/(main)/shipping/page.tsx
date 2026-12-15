import { Metadata } from "next"

import { getLiveShopRules } from "@lib/data/shop-rules"
import { getStorePolicies } from "@lib/data/store-policies"
import DispatchEstimate from "@modules/cart/components/dispatch-estimate"
import PostcodeCheck from "@modules/cart/components/postcode-check"
import {
  PoliciesUnavailable,
  PolicyPage,
  ShippingSummary,
} from "@modules/policies/templates"

// Shows the next dispatch date, which a saved copy of the page could get wrong.
export const dynamic = "force-dynamic"

export const metadata: Metadata = {
  title: "Delivery",
  description: "Delivery charges and times.",
}

export default async function ShippingPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const [{ current, currencyCode }, rules] = await Promise.all([
    getStorePolicies(countryCode),
    getLiveShopRules(),
  ])

  return (
    <PolicyPage title="Delivery">
      {current ? (
        <>
          <p>
            We deliver frozen food across mainland Great Britain with DPD.
          </p>
          <ShippingSummary policies={current} currencyCode={currencyCode} />
          <DispatchEstimate rules={rules} />
          <div className="max-w-sm">
            <PostcodeCheck />
          </div>
          <p className="text-ui-fg-subtle">
            The final delivery cost is shown at checkout before you pay.
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
