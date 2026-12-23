import { sdk } from "@lib/config"
import type { FetchArgs } from "@medusajs/js-sdk"

export type ShopRules = {
  min_order_amount: number
  delivery_area: string
  dispatch_weekdays: string[]
  cutoff_hour: number
  /** YYYY-MM-DD, or null when every day in the booking window is full. */
  next_dispatch_date: string | null
}

const fetchShopRules = (options: FetchArgs): Promise<ShopRules | null> =>
  sdk.client
    .fetch<{ shop_rules: ShopRules }>("/store/shop-rules", options)
    .then(({ shop_rules }) => shop_rules)
    .catch(() => null)

/**
 * The delivery rules set in Medusa Admin. Returns null if they can't be
 * loaded, so pages leave the details out rather than fail.
 *
 * May be out of date: Next.js serves the saved copy, however old, while it
 * fetches a new one. Use getLiveShopRules to show `next_dispatch_date`.
 */
export const getShopRules = () =>
  fetchShopRules({ next: { revalidate: 60 }, cache: "force-cache" })

/** The rules as they are now, for anything that promises a dispatch date. */
export const getLiveShopRules = () => fetchShopRules({ cache: "no-store" })
