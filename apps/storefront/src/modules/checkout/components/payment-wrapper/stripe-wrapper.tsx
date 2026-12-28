"use client"

import { Appearance, Stripe, StripeElementsOptions } from "@stripe/stripe-js"
import { Elements } from "@stripe/react-stripe-js"
import { HttpTypes } from "@medusajs/types"
import { createContext } from "react"

type StripeWrapperProps = {
  paymentSession: HttpTypes.StorePaymentSession
  stripeKey?: string
  stripePromise: Promise<Stripe | null> | null
  children: React.ReactNode
}

// Stripe's form lives in its own iframe, so it can't use the shop's styles.
// These repeat the brand colours from globals.css.
const appearance: Appearance = {
  theme: "stripe",
  variables: {
    colorPrimary: "#c63b17",
    colorBackground: "#ffffff",
    colorText: "#3d1a0e",
    colorTextSecondary: "#6b4535",
    colorTextPlaceholder: "#8a6a58",
    colorDanger: "#c8102e",
    borderRadius: "12px",
    fontFamily: "Inter, system-ui, sans-serif",
  },
  rules: {
    ".Input": { border: "1px solid #dccbb2", boxShadow: "none" },
    ".AccordionItem": {
      backgroundColor: "#ffffff",
      border: "1px solid #eee4d6",
    },
  },
}

// The shop doesn't take American Express. `disallowedCardBrands` is in
// Stripe.js but not yet in the types of the installed version.
// https://docs.stripe.com/payments/customize-payment-methods
const cardRules = { disallowedCardBrands: ["american_express"] }

export const StripeContext = createContext(false)

const StripeWrapper: React.FC<StripeWrapperProps> = ({
  paymentSession,
  stripeKey,
  stripePromise,
  children,
}) => {
  const options: StripeElementsOptions = {
    clientSecret: paymentSession!.data?.client_secret as string | undefined,
    locale: "en-GB",
    appearance,
    ...cardRules,
  }

  if (!stripeKey) {
    throw new Error(
      "Stripe key is missing. Set the NEXT_PUBLIC_STRIPE_KEY (Stripe) or NEXT_PUBLIC_MEDUSA_PAYMENTS_PUBLISHABLE_KEY (Medusa Payments) environment variable."
    )
  }

  if (!stripePromise) {
    throw new Error(
      "Stripe promise is missing. Make sure you have provided a valid Stripe key."
    )
  }

  if (!paymentSession?.data?.client_secret) {
    throw new Error(
      "Stripe client secret is missing. Cannot initialize Stripe."
    )
  }

  return (
    <StripeContext.Provider value={true}>
      <Elements options={options} stripe={stripePromise}>
        {children}
      </Elements>
    </StripeContext.Provider>
  )
}

export default StripeWrapper
