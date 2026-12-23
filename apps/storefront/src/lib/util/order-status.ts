import { HttpTypes } from "@medusajs/types"

const ORDER_STATUS: Record<string, string> = {
  not_fulfilled: "Being prepared",
  partially_fulfilled: "Being prepared",
  fulfilled: "Packed",
  partially_shipped: "Partly sent",
  shipped: "On its way",
  partially_delivered: "Partly delivered",
  delivered: "Delivered",
  canceled: "Cancelled",
}

const PAYMENT_STATUS: Record<string, string> = {
  not_paid: "Not paid",
  awaiting: "Not paid",
  requires_action: "Not paid",
  // The card is charged a moment after the order is placed.
  authorized: "Processing",
  partially_authorized: "Processing",
  captured: "Paid",
  partially_captured: "Partly paid",
  partially_refunded: "Partly refunded",
  refunded: "Refunded",
  canceled: "Cancelled",
}

/** "some_new_status" -> "Some new status", for any status not listed above. */
const toSentence = (status: string) => {
  const words = status.split("_").join(" ")
  return words.slice(0, 1).toUpperCase() + words.slice(1)
}

/** Where an order has got to, in words a customer would use. */
export const getOrderStatus = (order: HttpTypes.StoreOrder): string =>
  // Cancelling an order that was never packed leaves its fulfilment status
  // as "not_fulfilled", so check the order itself first.
  order.status === "canceled"
    ? ORDER_STATUS.canceled
    : ORDER_STATUS[order.fulfillment_status] ??
      toSentence(order.fulfillment_status)

export const getPaymentStatus = (order: HttpTypes.StoreOrder): string =>
  PAYMENT_STATUS[order.payment_status] ?? toSentence(order.payment_status)
