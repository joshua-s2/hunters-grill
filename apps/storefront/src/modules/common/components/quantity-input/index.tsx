"use client"

import { clx } from "@modules/common/components/ui"
import { useState } from "react"

/** The most of one product a customer can pick, on the product page and in the basket. */
export const MAX_QUANTITY = 99

const buttonClass =
  "grid h-full w-10 shrink-0 place-items-center text-lg hover:text-brand-gold disabled:opacity-40"

/**
 * − [number] +. The number can be typed too. onChange gets every valid
 * number (1 to MAX_QUANTITY) as it's typed; an empty or invalid box goes back
 * to the current value when the customer leaves it.
 */
const QuantityInput = ({
  value,
  onChange,
  disabled,
  className,
  "data-testid": testId = "quantity",
}: {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
  className?: string
  "data-testid"?: string
}) => {
  const [draft, setDraft] = useState(String(value))
  // Follow outside changes, e.g. the page resetting to 1 after adding.
  const [shown, setShown] = useState(value)
  if (value !== shown) {
    setShown(value)
    setDraft(String(value))
  }

  const set = (next: number) => {
    const clamped = Math.min(Math.max(next, 1), MAX_QUANTITY)
    setDraft(String(clamped))
    if (clamped !== value) {
      onChange(clamped)
    }
  }

  const handleType = (text: string) => {
    const digits = text.replace(/\D/g, "").slice(0, 2)
    setDraft(digits)
    const number = parseInt(digits, 10)
    if (number >= 1) {
      set(number)
    }
  }

  return (
    <div
      role="group"
      aria-label="Quantity"
      className={clx(
        "flex h-12 items-center rounded-full border border-ui-border-strong",
        className
      )}
    >
      <button
        type="button"
        className={buttonClass}
        aria-label="One fewer"
        disabled={disabled || value <= 1}
        onClick={() => set(value - 1)}
      >
        −
      </button>
      <input
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        aria-label="Quantity"
        className="w-8 bg-transparent text-center font-semibold outline-none disabled:opacity-40"
        value={draft}
        disabled={disabled}
        onChange={(event) => handleType(event.target.value)}
        onFocus={(event) => event.target.select()}
        onBlur={() => setDraft(String(value))}
        data-testid={testId}
      />
      <button
        type="button"
        className={buttonClass}
        aria-label="One more"
        disabled={disabled || value >= MAX_QUANTITY}
        onClick={() => set(value + 1)}
      >
        +
      </button>
    </div>
  )
}

export default QuantityInput
