"use server"

import { sdk } from "@lib/config"
import { CateringQuote } from "@lib/util/catering"
import { FetchError } from "@medusajs/js-sdk"

export type EnquiryState =
  | { state: "error"; error: string }
  | { state: "success"; displayId: number | null }
  | null

const text = (formData: FormData, key: string) =>
  String(formData.get(key) ?? "").trim()

export async function sendCateringEnquiry(
  _currentState: unknown,
  formData: FormData
): Promise<EnquiryState> {
  // People can't see this field, so only a bot fills it in. It gets no clue
  // that nothing was saved.
  if (text(formData, "website")) {
    return { state: "success", displayId: null }
  }

  try {
    const { enquiry } = await sdk.client.fetch<{
      enquiry: { display_id: number }
    }>("/store/catering/enquiries", {
      method: "POST",
      body: {
        name: text(formData, "name"),
        email: text(formData, "email"),
        phone: text(formData, "phone"),
        event_type: text(formData, "event_type"),
        event_date: text(formData, "event_date"),
        guests: Number(text(formData, "guests")),
        location: text(formData, "location"),
        message: text(formData, "message"),
      },
      cache: "no-store",
    })
    return { state: "success", displayId: enquiry.display_id }
  } catch (error) {
    return {
      state: "error",
      error:
        (error as FetchError).status === 400
          ? "Please check your details. The email must be valid and the event date must be after today."
          : "We couldn't send your enquiry. Please try again, or message us on WhatsApp.",
    }
  }
}

/** Never cached: it says whether the deposit has been paid. Null if the link is wrong. */
export async function getCateringQuote(
  token: string
): Promise<CateringQuote | null> {
  if (!/^[a-f0-9]{48}$/.test(token)) {
    return null
  }
  try {
    const { quote } = await sdk.client.fetch<{ quote: CateringQuote }>(
      `/store/catering/quotes/${token}`,
      { cache: "no-store" }
    )
    return quote
  } catch (error) {
    if ((error as FetchError).status === 404) {
      return null
    }
    throw error
  }
}

/** The Stripe page to pay the deposit on, or why it can't be paid. */
export async function startCateringDeposit(
  token: string
): Promise<{ url: string } | { error: string }> {
  const fallback = "We couldn't open the payment page. Please try again."
  if (!/^[a-f0-9]{48}$/.test(token)) {
    return { error: fallback }
  }
  try {
    return await sdk.client.fetch<{ url: string }>(
      `/store/catering/quotes/${token}/checkout`,
      { method: "POST", cache: "no-store" }
    )
  } catch (error) {
    // 400s are written for the customer; anything else isn't.
    const { status, message } = error as FetchError
    return { error: status === 400 && message ? message : fallback }
  }
}
