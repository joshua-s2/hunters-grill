import { getMinimumOrder } from "@lib/util/minimum-order"
import { convertToLocale } from "@lib/util/money"
import { HttpTypes } from "@medusajs/types"

/** "Add £12.00 more to reach our £30.00 minimum", with a progress bar. */
const MinimumOrder = ({
  cart,
  minimum,
}: {
  cart: HttpTypes.StoreCart
  minimum?: number | null
}) => {
  const order = getMinimumOrder(cart, minimum)

  if (!order) {
    return null
  }

  const money = (amount: number) =>
    convertToLocale({ amount, currency_code: cart.currency_code })

  return (
    <div data-testid="minimum-order">
      <p className="text-sm" role="status">
        {order.isMet ? (
          <span className="text-ui-fg-subtle">
            You&apos;ve reached our {money(order.minimum)} minimum order.
          </span>
        ) : (
          <>
            Add{" "}
            <strong className="text-brand-gold">
              {money(order.remaining)}
            </strong>{" "}
            more to reach our {money(order.minimum)} minimum order.
          </>
        )}
      </p>
      <div
        className="mt-2 h-1.5 overflow-hidden rounded-full bg-ui-bg-component"
        aria-hidden="true"
      >
        <div
          className="h-full rounded-full bg-brand-gold transition-[width] duration-300"
          style={{ width: `${order.percent}%` }}
        />
      </div>
    </div>
  )
}

export default MinimumOrder
