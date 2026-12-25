"use client"

import { startCateringDeposit } from "@lib/data/catering"
import ErrorMessage from "@modules/checkout/components/error-message"
import { useState } from "react"

/** Opens Stripe's payment page. Card details never touch the shop. */
const PayDeposit = ({ token, label }: { token: string; label: string }) => {
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const pay = async () => {
    setError(null)
    setIsPending(true)
    const result = await startCateringDeposit(token).catch(() => ({
      error: "We couldn't open the payment page. Please try again.",
    }))
    if ("url" in result) {
      window.location.assign(result.url)
      return
    }
    setError(result.error)
    setIsPending(false)
  }

  return (
    <div>
      <button
        type="button"
        onClick={pay}
        disabled={isPending}
        className="btn-gold w-full disabled:opacity-60 xsmall:w-auto"
        data-testid="pay-deposit-button"
      >
        {isPending ? "Opening payment page..." : label}
      </button>
      <ErrorMessage error={error} data-testid="pay-deposit-error" />
    </div>
  )
}

export default PayDeposit
