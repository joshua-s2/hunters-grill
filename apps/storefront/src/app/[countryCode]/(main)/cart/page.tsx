import { retrieveCart } from "@lib/data/cart"
import { retrieveCustomer } from "@lib/data/customer"
import { getLiveShopRules } from "@lib/data/shop-rules"
import CartTemplate from "@modules/cart/templates"
import { Metadata } from "next"
import { notFound } from "next/navigation"

export const metadata: Metadata = {
  title: "Basket",
  description: "View your basket",
}

// Where /api/payment-return sends customers whose bank or wallet step failed.
const PAYMENT_ERRORS: Record<string, string> = {
  payment_failed:
    "Your payment wasn't completed, so no order was placed and no money was taken. Please try again.",
  order_failed:
    "We couldn't place your order. If you paid from your bank, we'll refund you automatically. A hold on your card or PayPal clears by itself. Please try again or contact us.",
  payment_processing:
    "Your bank is still confirming your payment. Please don't pay again: your order will be placed as soon as it's confirmed. Contact us if you're not sure.",
}

export default async function Cart(props: {
  searchParams: Promise<{ error?: string | string[] }>
}) {
  const { error } = await props.searchParams
  const errorMessage =
    typeof error === "string" ? PAYMENT_ERRORS[error] : undefined

  const cart = await retrieveCart().catch((error) => {
    console.error(error)
    return notFound()
  })

  const [customer, rules] = await Promise.all([
    retrieveCustomer(),
    getLiveShopRules(),
  ])

  return (
    <>
      {errorMessage && (
        <div className="content-container pt-8">
          <p
            role="alert"
            className="rounded-xl border border-ui-border-error bg-ui-bg-subtle px-4 py-3 text-sm"
            data-testid="payment-return-error"
          >
            {errorMessage}
          </p>
        </div>
      )}
      <CartTemplate cart={cart} customer={customer} rules={rules} />
    </>
  )
}
