import type { MedusaContainer } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ORDER_EMAIL_FIELDS, toOrderEmailData } from "../../workflows/emails/order-email-data"
import type { PackingSlipAllergens, PackingSlipData } from "./render"

/** Everything the slip shows, read fresh so late allergen changes are included. */
export const getPackingSlipData = async (
  container: MedusaContainer,
  orderId: string
): Promise<PackingSlipData> => {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph(
    {
      entity: "order",
      fields: [...ORDER_EMAIL_FIELDS, "status", "items.product_id", "shipping_address.phone"],
      filters: { id: orderId },
    },
    { throwIfKeyNotFound: true }
  )

  const orderItems: any[] = order.items ?? []
  const productIds = [
    ...new Set(orderItems.map((item) => item.product_id).filter(Boolean)),
  ] as string[]
  const { data: products } = productIds.length
    ? await query.graph({
        entity: "product",
        fields: ["id", "product_allergens.*"],
        filters: { id: productIds },
      })
    : { data: [] }
  const allergensByProduct = new Map<string, PackingSlipAllergens | null>(
    products.map((product: any) => [
      product.id,
      product.product_allergens?.id ? product.product_allergens : null,
    ])
  )

  const { display_id, dispatch_date, address, order_note, items } = toOrderEmailData(order)

  return {
    display_id,
    canceled: order.status === "canceled",
    dispatch_date,
    address,
    phone: order.shipping_address?.phone?.trim() || null,
    order_note: order_note ?? null,
    items: items
      .map(({ title, variant, quantity }, index) => ({
        title,
        variant,
        quantity,
        allergens: allergensByProduct.get(orderItems[index].product_id) ?? null,
      }))
      // An item taken off the order by an edit stays on it with quantity 0.
      .filter((item) => item.quantity > 0),
  }
}
