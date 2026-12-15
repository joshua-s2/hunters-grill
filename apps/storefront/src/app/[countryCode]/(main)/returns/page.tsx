import { Metadata } from "next"

import { getStorePolicies } from "@lib/data/store-policies"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import {
  PlaceholderNotice,
  PoliciesUnavailable,
  PolicyPage,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export const metadata: Metadata = {
  title: "Returns and refunds",
  description: "What to do if something is wrong with your order.",
}

export default async function ReturnsPage(props: {
  params: Promise<{ countryCode: string }>
}) {
  const { countryCode } = await props.params
  const { current } = await getStorePolicies(countryCode)

  return (
    <PolicyPage title="Returns and refunds">
      {current?.returnWindowDays === 0 ? (
        <>
          <PlaceholderNotice />
          <p>
            If anything is wrong with your order, please{" "}
            <LocalizedClientLink
              href="/contact"
              className="text-brand-gold underline"
            >
              contact us
            </LocalizedClientLink>{" "}
            as soon as it arrives.
          </p>
        </>
      ) : current ? (
        <>
          <p>
            You can return items within {current.returnWindowDays} days of
            delivery. Items are returned by mail.
          </p>
          <p>
            {current.freeReturns
              ? "Return shipping is free."
              : "Return shipping costs are paid by the customer."}
          </p>
        </>
      ) : (
        <PoliciesUnavailable />
      )}
    </PolicyPage>
  )
}
