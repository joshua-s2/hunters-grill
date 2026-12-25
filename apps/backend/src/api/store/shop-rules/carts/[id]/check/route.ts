import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys, MedusaError } from "@medusajs/framework/utils"
import { assertCartCanBeOrdered } from "../../../../../../workflows/shop-rules/assert-cart-can-be-ordered"

/**
 * Whether a cart can become an order right now. The storefront asks this before
 * the card is authorised, so a customer is never asked to pay for an order the
 * shop would refuse.
 */
export async function GET(req: MedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [cart],
  } = await query.graph({
    entity: "cart",
    fields: [
      "id",
      "completed_at",
      "original_item_total",
      "shipping_address.postal_code",
      "shipping_address.country_code",
    ],
    filters: { id: req.params.id },
  })

  if (!cart) {
    throw new MedusaError(MedusaError.Types.NOT_FOUND, "Basket not found.")
  }

  try {
    if (!cart.completed_at) {
      await assertCartCanBeOrdered(cart, req.scope)
    }
    res.json({ can_order: true, reason: null })
  } catch (error) {
    // Refusals are an answer, not a failure. Anything else is a real error.
    if (
      error instanceof MedusaError &&
      [MedusaError.Types.NOT_ALLOWED, MedusaError.Types.INVALID_DATA].includes(
        error.type as "not_allowed" | "invalid_data"
      )
    ) {
      res.json({ can_order: false, reason: error.message })
      return
    }
    throw error
  }
}
