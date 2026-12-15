// Matches the most the basket page lets a customer pick per product.
const MAX_QUANTITY = 10

const buttonClass =
  "grid h-full w-11 place-items-center text-lg hover:text-brand-gold disabled:opacity-40"

const QuantityStepper = ({
  value,
  onChange,
  disabled,
}: {
  value: number
  onChange: (value: number) => void
  disabled?: boolean
}) => (
  <div
    role="group"
    aria-label="Quantity"
    className="flex h-12 items-center rounded-full border border-ui-border-strong"
  >
    <button
      type="button"
      className={buttonClass}
      aria-label="One fewer"
      disabled={disabled || value <= 1}
      onClick={() => onChange(value - 1)}
    >
      −
    </button>
    <span
      className="w-6 text-center font-semibold"
      aria-live="polite"
      data-testid="quantity"
    >
      {value}
    </span>
    <button
      type="button"
      className={buttonClass}
      aria-label="One more"
      disabled={disabled || value >= MAX_QUANTITY}
      onClick={() => onChange(value + 1)}
    >
      +
    </button>
  </div>
)

export default QuantityStepper
