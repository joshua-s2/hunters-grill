import { Radio as RadioGroupOption } from "@headlessui/react"
import { Text, clx } from "@modules/common/components/ui"
import React, { useContext, useEffect, useState } from "react"

import Radio from "@modules/common/components/radio"

import { getPaymentInfo, isManual } from "@lib/constants"
import { getPaymentErrorMessage } from "@lib/util/payment-error"
import SkeletonCardDetails from "@modules/skeletons/components/skeleton-card-details"
import { HttpTypes } from "@medusajs/types"
import { PaymentElement } from "@stripe/react-stripe-js"
import PaymentTest from "../payment-test"
import { StripeContext } from "../payment-wrapper/stripe-wrapper"

// Long enough for a slow phone connection, short enough not to leave a
// customer looking at an empty box.
const SLOW_FORM_MS = 12_000

type PaymentContainerProps = {
  paymentProviderId: string
  selectedPaymentOptionId: string | null
  disabled?: boolean
  children?: React.ReactNode
}

const PaymentContainer: React.FC<PaymentContainerProps> = ({
  paymentProviderId,
  selectedPaymentOptionId,
  disabled = false,
  children,
}) => {
  const isDevelopment = process.env.NODE_ENV === "development"
  const paymentInfo = getPaymentInfo(paymentProviderId)

  return (
    <RadioGroupOption
      key={paymentProviderId}
      value={paymentProviderId}
      disabled={disabled}
      className={clx(
        "flex flex-col gap-y-2 text-small-regular cursor-pointer py-4 border rounded-rounded px-4 xsmall:px-8 mb-2 hover:shadow-borders-interactive-with-active",
        {
          "border-ui-border-interactive":
            selectedPaymentOptionId === paymentProviderId,
        }
      )}
    >
      <div className="flex items-center justify-between ">
        <div className="flex items-center gap-x-4">
          <Radio checked={selectedPaymentOptionId === paymentProviderId} />
          <Text className="text-base-regular">
            {paymentInfo?.title || paymentProviderId}
          </Text>
          {isManual(paymentProviderId) && isDevelopment && (
            <PaymentTest className="hidden small:block" />
          )}
        </div>
        <span className="justify-self-end text-ui-fg-base">
          {paymentInfo?.icon}
        </span>
      </div>
      {isManual(paymentProviderId) && isDevelopment && (
        <PaymentTest className="small:hidden text-[10px]" />
      )}
      {children}
    </RadioGroupOption>
  )
}

export default PaymentContainer

export const StripePaymentContainer = ({
  paymentProviderId,
  selectedPaymentOptionId,
  disabled = false,
  cart,
  setError,
  setPaymentComplete,
}: Omit<PaymentContainerProps, "children"> & {
  cart: HttpTypes.StoreCart
  setError: (error: string | null) => void
  setPaymentComplete: (complete: boolean) => void
}) => {
  const stripeReady = useContext(StripeContext)
  const isSelected = selectedPaymentOptionId === paymentProviderId
  // The form comes from Stripe's servers, so it can arrive late or not at all.
  const [formStatus, setFormStatus] = useState<"loading" | "slow" | "done">(
    "loading"
  )

  useEffect(() => {
    if (!isSelected || formStatus !== "loading") {
      return
    }
    const timer = setTimeout(() => setFormStatus("slow"), SLOW_FORM_MS)
    return () => clearTimeout(timer)
  }, [isSelected, formStatus])

  return (
    <PaymentContainer
      paymentProviderId={paymentProviderId}
      selectedPaymentOptionId={selectedPaymentOptionId}
      disabled={disabled}
    >
      {isSelected &&
        (stripeReady ? (
          <div className="my-4 transition-all duration-150 ease-in-out">
            <Text className="txt-medium-plus text-ui-fg-base mb-1">
              Enter your payment details:
            </Text>
            {formStatus !== "done" && <SkeletonCardDetails />}
            <PaymentElement
              onReady={() => setFormStatus("done")}
              options={{
                layout: "accordion",
                // Saves retyping, and stops Stripe guessing the card's country
                // from where the customer happens to be.
                defaultValues: {
                  billingDetails: {
                    name: [
                      cart.billing_address?.first_name,
                      cart.billing_address?.last_name,
                    ]
                      .filter(Boolean)
                      .join(" "),
                    email: cart.email ?? undefined,
                    address: {
                      country:
                        cart.billing_address?.country_code?.toUpperCase(),
                      postal_code: cart.billing_address?.postal_code,
                    },
                  },
                },
              }}
              onChange={(e) => {
                // Stripe also sends an empty change while the form loads, which
                // must not wipe the reason the last payment failed.
                if (!e.empty || e.complete) {
                  setError(null)
                }
                setPaymentComplete(e.complete)
              }}
              // Without a handler Stripe.js reports a failed mount as an
              // unhandled "payment Element loaderror" and the option renders
              // blank with no explanation. Surface it in the checkout's own
              // error slot instead.
              onLoadError={(e) => {
                setFormStatus("done")
                setPaymentComplete(false)
                setError(
                  getPaymentErrorMessage(e.error) ??
                    "Could not load the payment methods."
                )
              }}
            />
          </div>
        ) : (
          <SkeletonCardDetails />
        ))}
      {isSelected && formStatus === "slow" && (
        <Text
          className="txt-medium text-ui-fg-subtle"
          role="status"
          data-testid="payment-form-slow"
        >
          The payment form is taking longer than usual to load. If it
          doesn&apos;t appear, check your connection and refresh the page. Your
          basket is saved.
        </Text>
      )}
    </PaymentContainer>
  )
}
