"use client"

import { ShopRules } from "@lib/data/shop-rules"
import { getMinimumOrder } from "@lib/util/minimum-order"
import DispatchEstimate from "@modules/cart/components/dispatch-estimate"
import MinimumOrder from "@modules/cart/components/minimum-order"
import PostcodeCheck from "@modules/cart/components/postcode-check"
import { Heading } from "@modules/common/components/ui"

import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import DiscountCode from "@modules/checkout/components/discount-code"
import LocalizedClientLink from "@modules/common/components/localized-client-link"
import { HttpTypes } from "@medusajs/types"

type SummaryProps = {
  cart: HttpTypes.StoreCart
  rules: ShopRules | null
}

function getCheckoutStep(cart: HttpTypes.StoreCart) {
  if (!cart?.shipping_address?.address_1 || !cart.email) {
    return "address"
  } else if (cart?.shipping_methods?.length === 0) {
    return "delivery"
  } else {
    return "payment"
  }
}

const Summary = ({ cart, rules }: SummaryProps) => {
  const step = getCheckoutStep(cart)
  const isBelowMinimum =
    getMinimumOrder(cart, rules?.min_order_amount)?.isMet === false

  return (
    <div className="flex flex-col gap-y-4">
      <Heading level="h2" className="text-[2rem] leading-[2.75rem]">
        Summary
      </Heading>
      <DiscountCode cart={cart} />
      <Divider />
      <CartTotals totals={cart} />
      <MinimumOrder cart={cart} minimum={rules?.min_order_amount} />
      {isBelowMinimum ? (
        <LocalizedClientLink
          href="/store"
          className="btn-gold"
          data-testid="keep-shopping-button"
        >
          Add more to your basket
        </LocalizedClientLink>
      ) : (
        <LocalizedClientLink
          href={"/checkout?step=" + step}
          className="btn-gold"
          data-testid="checkout-button"
        >
          Go to checkout
        </LocalizedClientLink>
      )}
      <DispatchEstimate rules={rules} />
      <Divider />
      <PostcodeCheck />
    </div>
  )
}

export default Summary
