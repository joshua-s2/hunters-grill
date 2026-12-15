import { completeCartWorkflow } from "@medusajs/medusa/core-flows"
import { assertCartCanBeOrdered } from "../shop-rules/assert-cart-can-be-ordered"

/** Final check before an order is created and its payment is authorised. */
completeCartWorkflow.hooks.validate(async ({ cart }, { container }) => {
  // A retried completion of a cart that already became an order must not be
  // re-checked: the order exists and its dispatch day is already booked.
  if (cart.completed_at) {
    return
  }
  await assertCartCanBeOrdered(cart, container)
})
