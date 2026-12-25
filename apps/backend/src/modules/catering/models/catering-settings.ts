import { model } from "@medusajs/framework/utils"

/** A single row. Until it exists the module returns DEFAULT_CATERING_SETTINGS. */
const CateringSettings = model.define("catering_settings", {
  id: model.id({ prefix: "caterset" }).primaryKey(),
  deposit_percent: model.number(),
  refund_days: model.number(),
  balance_days: model.number().default(14),
})

export default CateringSettings
