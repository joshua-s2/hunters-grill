import { Metadata } from "next"

import { BRAND, COMPANY_DETAILS } from "@lib/brand"
import { getShopRules } from "@lib/data/shop-rules"
import { convertToLocale } from "@lib/util/money"
import { buildPageMetadata } from "@lib/util/page-metadata"
import {
  ContactLinks,
  PolicyLink,
  PolicyList,
  PolicyPage,
  PolicySection,
  PolicyStatus,
} from "@modules/policies/templates"

export const dynamic = "force-static"
export const revalidate = 60

export async function generateMetadata(props: {
  params: Promise<{ countryCode: string }>
}): Promise<Metadata> {
  const { countryCode } = await props.params

  return buildPageMetadata({
    countryCode,
    path: "/terms",
    title: "Terms of service",
    description: `The terms for buying from ${BRAND.name} and booking event catering.`,
  })
}

export default async function TermsPage() {
  const rules = await getShopRules()

  return (
    <PolicyPage title="Terms of service">
      <PolicyStatus />
      <PolicySection title="Who we are">
        <p>
          {BRAND.name} is a trading name of {COMPANY_DETAILS}
        </p>
        <p>
          To contact us, <ContactLinks />.
        </p>
        <p>
          These terms apply when you buy from this website or book event
          catering. Our{" "}
          <PolicyLink href="/shipping">delivery</PolicyLink>,{" "}
          <PolicyLink href="/returns">returns and refunds</PolicyLink> and{" "}
          <PolicyLink href="/allergens">allergens</PolicyLink> pages are part of
          them.
        </p>
      </PolicySection>

      <PolicySection title="Ordering">
        <PolicyList>
          <li>
            Your order is accepted, and there&apos;s a contract between us, when
            we email you to confirm it.
          </li>
          {rules && (
            <li>
              The minimum order is{" "}
              {convertToLocale({
                amount: rules.min_order_amount,
                currency_code: "gbp",
              })}{" "}
              of food, before any discounts and not counting delivery.
            </li>
          )}
          <li>
            If we can&apos;t supply something after you&apos;ve ordered,
            we&apos;ll tell you and refund what you paid for it.
          </li>
          <li>
            Photos are a guide. Handmade food varies a little in look and size.
          </li>
        </PolicyList>
      </PolicySection>

      <PolicySection title="Prices and payment">
        <PolicyList>
          <li>
            Prices are in pounds and are the full price. Delivery is added at
            checkout, before you pay.
          </li>
          <li>
            You can pay by the methods shown at checkout. We don&apos;t accept
            American Express. Payments are handled by Stripe, and we never see
            your full card number.
          </li>
          <li>We take payment when you place your order.</li>
          <li>
            Prices can change, but not for an order we&apos;ve accepted. If a
            price was clearly a mistake, we&apos;ll contact you before sending
            anything, and you can pay the right price or cancel for a full
            refund.
          </li>
          <li>
            Discount codes can&apos;t be swapped for cash, and may have an end
            date or a limit on how often they can be used.
          </li>
        </PolicyList>
      </PolicySection>

      <PolicySection title="Delivery and cancelling">
        <p>
          You can cancel for a full refund before we send your order. After
          that there&apos;s no right to change your mind, because our food can
          spoil quickly. If something is wrong with it, you&apos;re entitled to
          a refund or replacement. See{" "}
          <PolicyLink href="/returns">returns and refunds</PolicyLink>.
        </p>
        <p>
          The food is our responsibility until it&apos;s delivered to you. After
          that, please store and cook it as the label says.
        </p>
      </PolicySection>

      <PolicySection title="Event catering">
        <PolicyList>
          <li>
            Asking for a quote is free and doesn&apos;t commit you to anything.
          </li>
          <li>
            Your event is booked once we&apos;ve received your deposit. This is
            usually half of the total.
          </li>
          <li>
            The balance is usually due 14 days before the event. If your event
            is sooner than that, the full amount is due when you book.
          </li>
          <li>
            Your quote shows the exact amounts, when the balance is due, and the
            last day you can cancel and get your deposit back. After that day
            we may keep the deposit to cover our costs.
          </li>
          <li>
            The 14-day right to cancel doesn&apos;t apply to catering booked for
            a set date.
          </li>
          <li>
            If the date, place, menu or number of guests changes, tell us as
            soon as you can. We&apos;ll do our best, and agree any change in
            price with you first.
          </li>
          <li>
            If we have to cancel, we&apos;ll refund everything you&apos;ve paid.
          </li>
        </PolicyList>
      </PolicySection>

      <PolicySection title="Your account">
        <p>
          You don&apos;t need an account to order. If you have one, keep your
          password private and tell us if you think someone else has used it.
          You can ask us to close your account at any time.
        </p>
      </PolicySection>

      <PolicySection title="If things go wrong">
        <PolicyList>
          <li>
            If we break these terms, we&apos;re responsible for loss you suffer
            that we could both have expected when you ordered. We sell to people
            for their own use, so we aren&apos;t responsible for business
            losses.
          </li>
          <li>
            We aren&apos;t responsible for delays caused by things outside our
            control, such as severe weather. We&apos;ll contact you, and if the
            delay is long you can cancel for a refund.
          </li>
          <li>
            Nothing here limits our responsibility for death or injury caused by
            our negligence, for fraud, for unsafe food, or for anything else the
            law doesn&apos;t let us limit. Your legal rights as a consumer
            aren&apos;t affected.
          </li>
        </PolicyList>
      </PolicySection>

      <PolicySection title="Complaints and the law">
        <p>
          If you&apos;re unhappy, please tell us first so we can put it right:{" "}
          <ContactLinks />.
        </p>
        <p>
          These terms are governed by the law of England and Wales. If you live
          in Scotland, you can also bring a claim in the Scottish courts and
          keep the protection of Scottish consumer law.
        </p>
        <p>
          We may update these terms. The version on this page when you order is
          the one that applies to that order.
        </p>
      </PolicySection>
    </PolicyPage>
  )
}
