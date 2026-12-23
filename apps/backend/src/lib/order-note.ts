import { MedusaError } from "@medusajs/framework/utils"

/**
 * A customer's note to the kitchen, e.g. "please leave with the neighbour".
 * The storefront saves it on the cart as `metadata.order_note`, and Medusa
 * copies cart metadata onto the order when it's placed. The storefront keeps a
 * copy of the limit in src/lib/util/order-note.ts.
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

/** Why a note can't be saved as it is, or null. */
export const orderNoteProblem = (note: unknown): string | null => {
  if (note === undefined || note === null) {
    return null
  }
  if (typeof note !== "string") {
    return "The order note must be text."
  }
  if (note.trim().length > ORDER_NOTE_MAX_LENGTH) {
    return `The order note can be at most ${ORDER_NOTE_MAX_LENGTH} characters.`
  }
  return null
}

/**
 * Store cart routes accept any metadata, so this keeps a note to a length the
 * kitchen, the emails and the packing slips can show.
 */
export const assertOrderNote = (body: unknown): void => {
  const metadata = (body as { metadata?: unknown } | undefined)?.metadata
  if (!metadata || typeof metadata !== "object") {
    return
  }
  const problem = orderNoteProblem(
    (metadata as Record<string, unknown>)[ORDER_NOTE_KEY]
  )
  if (problem) {
    throw new MedusaError(MedusaError.Types.INVALID_DATA, problem)
  }
}
