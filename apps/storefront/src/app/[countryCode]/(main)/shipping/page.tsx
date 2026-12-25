import { Metadata } from "next"

import { getLiveShopRules } from "@lib/data/shop-rules"
import { getStorePolicies } from "@lib/data/store-policies"
import { formatHour, formatWeekdays } from "@lib/util/dispatch"
import { convertToLocale } from "@lib/util/money"
import { buildPageMetadata } from "@lib/util/page-metadata"
import DispatchEstimate from "@modules/cart/components/dispatch-estimate"
import PostcodeCheck from "@modules/cart/components/postcode-check"
import {
  ContactLinks,
  formatShippingRate,
  PolicyLink,
  PolicyPage,
  PolicySection,
  PolicyStatus,
} from "@modules/policies/templates"

// Shows the next dispatch date, which a saved copy of the page could get wrong.
export const dynamic = "force-dynamic"

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params

  return buildPageMetadata({
    countryCode,
    path: "/shipping",
    title: "Delivery",
    description: "Where we deliver, what it costs and when your order arrives.",
  })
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
      <PolicyStatus />
      <PolicySection title="Where we deliver">
        <p>
          We deliver frozen food across mainland Great Britain with DPD. We
          don&apos;t deliver to Northern Ireland, the Channel Islands, the Isle
          of Man, or parts of the Scottish Highlands and Islands. We don&apos;t
          offer collection.
        </p>
        <div className="max-w-sm">
          <PostcodeCheck />
        </div>
      </PolicySection>

      <PolicySection title="What it costs">
        {current && (
          <p>
            Delivery is {formatShippingRate(current.shippingRate, currencyCode)}{" "}
            for each order, however much you buy.
          </p>
        )}
        {rules && (
          <p>
            The minimum order is{" "}
            {convertToLocale({
              amount: rules.min_order_amount,
              currency_code: currencyCode || "gbp",
            })}{" "}
            of food, before any discounts and not counting delivery.
          </p>
        )}
        <p>You&apos;ll see the full cost at checkout before you pay.</p>
      </PolicySection>

      <PolicySection title="When it arrives">
        {rules && (
          <p>
            We send orders {formatWeekdays(rules.dispatch_weekdays)}. Order
            before {formatHour(rules.cutoff_hour)} on one of those days and
            we aim to send it the same day. Later orders go out on the next
            dispatch day.
          </p>
        )}
        <DispatchEstimate rules={rules} />
        <p>
          DPD normally delivers the working day after we send your order. We
          don&apos;t send orders on bank holidays or when we&apos;re closed. If
          we expect a delay, we&apos;ll contact you.
        </p>
        <p>
          We&apos;ll email you a tracking link when your order leaves us.
        </p>
      </PolicySection>

      <PolicySection title="On the day">
        <p>
          Your food is frozen, so please make sure someone can take it in and
          put it in the freezer straight away. Follow the storage and cooking
          instructions on the label.
        </p>
        <p>
          Check your address and phone number carefully when you order. If you
          spot a mistake or won&apos;t be in, tell us as soon as you can and
          we&apos;ll do our best to help: <ContactLinks />.
        </p>
        <p>
          If your order is late, damaged or has defrosted, see{" "}
          <PolicyLink href="/returns">returns and refunds</PolicyLink>.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
