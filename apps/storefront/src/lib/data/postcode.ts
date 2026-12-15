"use server"

import { sdk } from "@lib/config"

export type PostcodeResult = {
  postcode: string
  deliverable: boolean
  message: string
}

/** Whether we deliver to a postcode, with the sentence to show the customer. */
export async function checkPostcode(postcode: string): Promise<PostcodeResult> {
  const trimmed = postcode.trim().slice(0, 10)

  if (trimmed.length < 2) {
    return {
      postcode: trimmed,
      deliverable: false,
      message: "Please enter your postcode.",
    }
  }

  return sdk.client
    .fetch<{ deliverable: boolean; reason: string | null }>(
      "/store/shop-rules/postcode-check",
      { query: { postcode: trimmed }, cache: "no-store" }
    )
    .then(({ deliverable, reason }) => ({
      postcode: trimmed,
      deliverable,
      message: deliverable
        ? `Yes, we deliver to ${trimmed.toUpperCase()}.`
        : reason ?? "Sorry, we can't deliver there.",
    }))
    .catch(() => ({
      postcode: trimmed,
      deliverable: false,
      message: "We couldn't check that just now. Please try again.",
    }))
}
