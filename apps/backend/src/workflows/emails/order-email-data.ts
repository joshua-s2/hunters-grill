import { getOrderNote } from "../../lib/order-note"
import type { OrderEmailData } from "../../modules/email/templates"

/** Order fields the order emails need, for Query. */
export const ORDER_EMAIL_FIELDS = [
  "id",
  "display_id",
  "email",
  "no_notification",
  "item_subtotal",
  "item_total",
  "discount_total",
  "shipping_total",
  "total",
  "items.product_title",
  "items.title",
  "items.variant_title",
  "items.quantity",
  "items.total",
  "shipping_methods.name",
  "shipping_address.first_name",
  "shipping_address.last_name",
  "shipping_address.company",
  "shipping_address.address_1",
  "shipping_address.address_2",
  "shipping_address.city",
  "shipping_address.province",
  "shipping_address.postal_code",
  "shipping_address.country_code",
  "dispatch_booking.dispatch_date",
  "metadata",
]

type Address = {
  first_name?: string | null
  last_name?: string | null
  company?: string | null
  address_1?: string | null
  address_2?: string | null
  city?: string | null
  province?: string | null
  postal_code?: string | null
  country_code?: string | null
} | null

// Query returns totals as numbers or BigNumber objects depending on the field.
export const toNumber = (value: unknown) => Number(value ?? 0) || 0

/** A plain copy of the order for an email, so the email can be sent again as it was. */
export function toOrderEmailData(order: any): OrderEmailData {
  const address: Address = order.shipping_address ?? null
  const name = [address?.first_name, address?.last_name]
    .filter(Boolean)
    .join(" ")

  return {
    order_id: order.id,
    display_id: order.display_id,
    country_code: address?.country_code?.toLowerCase() || "gb",
    first_name: address?.first_name?.trim() ?? "",
    items: (order.items ?? []).map((item: any) => ({
      title: item.product_title ?? item.title,
      variant:
        item.variant_title && item.variant_title !== "Default variant"
          ? item.variant_title
          : null,
      quantity: toNumber(item.quantity),
      total: toNumber(item.total),
    })),
    item_subtotal: toNumber(order.item_subtotal),
    discount_total: toNumber(order.discount_total),
    shipping_total: toNumber(order.shipping_total),
    // Not order.total: refunds lower that (as credit lines), and these emails
    // show what the customer paid.
    total: toNumber(order.item_total) + toNumber(order.shipping_total),
    shipping_method: order.shipping_methods?.[0]?.name ?? null,
    address: [
      name,
      address?.company,
      address?.address_1,
      address?.address_2,
      address?.city,
      address?.province,
      address?.postal_code?.toUpperCase(),
    ].filter((line): line is string => !!line?.trim()),
    dispatch_date: order.dispatch_booking?.dispatch_date ?? null,
    order_note: getOrderNote(order.metadata),
  }
}
