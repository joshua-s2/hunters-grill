"use client"

import { checkPostcode, PostcodeResult } from "@lib/data/postcode"
import { clx } from "@modules/common/components/ui"
import { useActionState } from "react"

/** Lets a customer find out if we deliver to them before they check out. */
const PostcodeCheck = () => {
  const [result, formAction, isPending] = useActionState(
    async (_: PostcodeResult | null, formData: FormData) =>
      checkPostcode(String(formData.get("postcode") ?? "")),
    null
  )

  return (
    <form action={formAction} data-testid="postcode-check">
      <label htmlFor="postcode-check" className="text-sm font-semibold">
        Do we deliver to you?
      </label>
      <div className="mt-2 flex gap-2">
        <input
          id="postcode-check"
          name="postcode"
          // React clears the form after each check; this puts the text back.
          defaultValue={result?.postcode}
          required
          maxLength={10}
          autoComplete="postal-code"
          placeholder="Your postcode"
          aria-describedby="postcode-check-result"
          className="h-10 min-w-0 flex-1 rounded-full border border-ui-border-strong bg-ui-bg-field px-4 text-sm uppercase placeholder:normal-case placeholder:text-ui-fg-muted"
        />
        <button
          type="submit"
          disabled={isPending}
          className="btn-outline !py-2 disabled:opacity-60"
        >
          {isPending ? "Checking..." : "Check"}
        </button>
      </div>
      <p
        id="postcode-check-result"
        role="status"
        className={clx(
          "mt-2 text-sm empty:hidden",
          result?.deliverable ? "text-brand-light" : "text-ui-fg-error"
        )}
      >
        {!isPending && result?.message}
      </p>
    </form>
  )
}

export default PostcodeCheck
