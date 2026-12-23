"use client"

import { saveOrderNote } from "@lib/data/cart"
import { getOrderNote, ORDER_NOTE_MAX_LENGTH } from "@lib/util/order-note"
import { HttpTypes } from "@medusajs/types"
import { clx } from "@modules/common/components/ui"
import { useActionState, useState } from "react"

type State = { note: string | null; error: string | null; saved: boolean }

/** An optional note for the kitchen, kept on the cart and copied onto the order. */
const OrderNote = ({ cart }: { cart: HttpTypes.StoreCart }) => {
  const savedNote = getOrderNote(cart.metadata)
  const [text, setText] = useState(savedNote ?? "")

  const [state, formAction, isPending] = useActionState(
    async (_: State, formData: FormData): Promise<State> => {
      const result = await saveOrderNote(
        String(formData.get("order_note") ?? "")
      )
      if (!result.error) {
        setText(result.note ?? "")
      }
      return { ...result, saved: !result.error }
    },
    { note: savedNote, error: null, saved: false }
  )

  const changed =
    text.trim() !== (state.error ? savedNote ?? "" : state.note ?? "")
  const status = state.error
    ? state.error
    : state.saved && !changed
    ? state.note
      ? "Note saved. We'll see it with your order."
      : "Note removed."
    : ""

  return (
    <form action={formAction} data-testid="order-note">
      <label htmlFor="order-note" className="text-sm font-semibold">
        Note for the kitchen (optional)
      </label>
      <p id="order-note-help" className="mt-1 text-sm text-ui-fg-subtle">
        For example, a message about your delivery. We can&apos;t change our
        recipes or leave allergens out, so please check the allergen information
        before you order.
      </p>
      <textarea
        id="order-note"
        name="order_note"
        value={text}
        onChange={(event) => setText(event.target.value)}
        maxLength={ORDER_NOTE_MAX_LENGTH}
        rows={3}
        aria-describedby="order-note-help order-note-status"
        className="mt-2 w-full rounded-2xl border border-ui-border-strong bg-ui-bg-field px-4 py-3 text-sm placeholder:text-ui-fg-muted"
      />
      <div className="mt-2 flex items-center justify-between gap-4">
        <p
          id="order-note-status"
          role="status"
          className={clx(
            "text-sm",
            state.error ? "text-ui-fg-error" : "text-brand-light"
          )}
        >
          {!isPending && status}
        </p>
        <div className="flex shrink-0 items-center gap-3">
          <span className="text-xs text-ui-fg-muted">
            {text.length}/{ORDER_NOTE_MAX_LENGTH}
          </span>
          <button
            type="submit"
            disabled={isPending || !changed}
            className="btn-outline !py-2 disabled:opacity-60"
          >
            {isPending ? "Saving..." : "Save note"}
          </button>
        </div>
      </div>
    </form>
  )
}

export default OrderNote
