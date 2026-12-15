import { sdk } from "@lib/config"

export type ShopRules = {
  min_order_amount: number
  delivery_area: string
  dispatch_weekdays: string[]
  cutoff_hour: number
  /** YYYY-MM-DD, or null when every day in the booking window is full. */
  next_dispatch_date: string | null
}

/**
 * The delivery rules set in Medusa Admin. Returns null if they can't be
 * loaded, so pages leave the details out rather than fail.
 */
export const getShopRules = async (): Promise<ShopRules | null> =>
  sdk.client
    .fetch<{ shop_rules: ShopRules }>("/store/shop-rules", {
      next: { revalidate: 60 },
      cache: "force-cache",
    })
    .then(({ shop_rules }) => shop_rules)
    .catch(() => null)
