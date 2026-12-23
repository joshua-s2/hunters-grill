/**
 * The customer's note to the kitchen. Saved on the cart as `metadata.order_note`;
 * Medusa copies it onto the order. The backend checks the same limit in
 * src/lib/order-note.ts.
 */
export const ORDER_NOTE_KEY = "order_note"
export const ORDER_NOTE_MAX_LENGTH = 500

/** The note on a cart or order, or null if there isn't one. */
export const getOrderNote = (
  metadata: Record<string, unknown> | null | undefined
): string | null => {
  const note = metadata?.[ORDER_NOTE_KEY]
  return typeof note === "string" && note.trim() ? note.trim() : null
}
