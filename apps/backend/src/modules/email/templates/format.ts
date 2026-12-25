const ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
}

/** Makes customer-typed text (names, addresses) safe to put in HTML. */
export const escapeHtml = (value: unknown): string =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char])

export const formatGbp = (amount: number): string =>
  new Intl.NumberFormat("en-GB", { style: "currency", currency: "GBP" }).format(
    amount
  )

/** "2026-12-17" -> "Thursday 17 December" */
export const formatDispatchDate = (date: string): string =>
  new Date(`${date}T12:00:00Z`)
    .toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      timeZone: "Europe/London",
    })
    .replace(",", "")

/** "2027-03-06" -> "Saturday 6 March 2027", for dates that may be next year. */
export const formatFullDate = (date: string): string =>
  `${formatDispatchDate(date)} ${date.slice(0, 4)}`

/** The customer's own view of the order, which needs no login. */
export const orderUrl = (
  storefrontUrl: string,
  data: { country_code: string; order_id: string }
) =>
  `${storefrontUrl}/${encodeURIComponent(data.country_code || "gb")}/order/${encodeURIComponent(data.order_id)}/confirmed`
