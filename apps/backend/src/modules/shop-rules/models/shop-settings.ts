import { model } from "@medusajs/framework/utils"

/**
 * The business's checkout rules. A single row; until it exists the module
 * returns DEFAULT_SHOP_RULES. See src/lib/checkout-rules.ts for the meaning
 * of each field.
 */
const ShopSettings = model.define("shop_settings", {
  id: model.id({ prefix: "shopset" }).primaryKey(),
  min_order_amount: model.bigNumber(),
  excluded_postcodes: model.array(),
  dispatch_weekdays: model.array(),
  cutoff_hour: model.number(),
  lead_days: model.number(),
  daily_order_cap: model.number().nullable(),
  closed_dates: model.array(),
  booking_horizon_days: model.number(),
})

export default ShopSettings
