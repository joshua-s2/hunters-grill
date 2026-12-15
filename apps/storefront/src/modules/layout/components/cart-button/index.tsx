import { retrieveCart } from "@lib/data/cart"
import { getShopRules } from "@lib/data/shop-rules"
import CartDropdown from "../cart-dropdown"

export default async function CartButton() {
  const [cart, rules] = await Promise.all([
    retrieveCart().catch(() => null),
    getShopRules(),
  ])

  return <CartDropdown cart={cart} minimumOrder={rules?.min_order_amount} />
}
