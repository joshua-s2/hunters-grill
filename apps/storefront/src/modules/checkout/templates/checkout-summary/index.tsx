import { Heading } from "@modules/common/components/ui"

import { getLiveShopRules } from "@lib/data/shop-rules"
import DispatchEstimate from "@modules/cart/components/dispatch-estimate"
import MinimumOrder from "@modules/cart/components/minimum-order"
import ItemsPreviewTemplate from "@modules/cart/templates/preview"
import DiscountCode from "@modules/checkout/components/discount-code"
import CartTotals from "@modules/common/components/cart-totals"
import Divider from "@modules/common/components/divider"
import { HttpTypes } from "@medusajs/types"

const CheckoutSummary = async ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const rules = await getLiveShopRules()

  return (
    <div className="sticky top-0 flex flex-col-reverse small:flex-col gap-y-8 py-8 small:py-0 ">
      <div className="w-full flex flex-col">
        <Divider className="my-6 small:hidden" />
        <Heading
          level="h2"
          className="flex flex-row text-3xl-regular items-baseline"
        >
          Your basket
        </Heading>
        <Divider className="my-6" />
        <CartTotals totals={cart} />
        <div className="my-4 flex flex-col gap-y-4">
          <MinimumOrder cart={cart} minimum={rules?.min_order_amount} />
          <DispatchEstimate rules={rules} />
        </div>
        <ItemsPreviewTemplate cart={cart} />
        <div className="my-6">
          <DiscountCode cart={cart} />
        </div>
      </div>
    </div>
  )
}

export default CheckoutSummary
