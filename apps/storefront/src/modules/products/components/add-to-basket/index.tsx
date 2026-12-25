"use client"

import { addToCart } from "@lib/data/cart"
import { notifyCartUpdated } from "@lib/util/cart-events"
import { useParams } from "next/navigation"
import { useEffect, useState } from "react"

type Status = "idle" | "adding" | "added" | "error"

const LABELS: Record<Status, string> = {
  idle: "Add to basket",
  adding: "Adding...",
  added: "Added ✓",
  error: "Try again",
}

/** One-tap add for products sold in a single size. */
const AddToBasket = ({
  variantId,
  productTitle,
}: {
  variantId: string
  productTitle: string
}) => {
  const { countryCode } = useParams<{ countryCode: string }>()
  const [status, setStatus] = useState<Status>("idle")

  useEffect(() => {
    if (status !== "added") {
      return
    }
    const timer = setTimeout(() => setStatus("idle"), 2000)
    return () => clearTimeout(timer)
  }, [status])

  const add = async () => {
    setStatus("adding")
    try {
      await addToCart({ variantId, quantity: 1, countryCode })
      notifyCartUpdated()
      setStatus("added")
    } catch {
      setStatus("error")
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={add}
        disabled={status === "adding"}
        aria-label={`${LABELS[status]}: ${productTitle}`}
        className="btn-gold whitespace-nowrap !px-2 !py-2.5 w-full xsmall:w-auto xsmall:!px-4 disabled:opacity-60"
        data-testid="quick-add-button"
      >
        {LABELS[status]}
      </button>
      <span role="status" className="sr-only">
        {status === "added" && `${productTitle} added to your basket`}
        {status === "error" && `${productTitle} could not be added`}
      </span>
    </>
  )
}

export default AddToBasket
