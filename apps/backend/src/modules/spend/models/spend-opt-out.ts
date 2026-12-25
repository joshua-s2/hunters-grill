import { model } from "@medusajs/framework/utils"

/** A customer who asked us not to add up what they spend. */
const SpendOptOut = model
  .define("spend_opt_out", {
    id: model.id({ prefix: "spendout" }).primaryKey(),
    customer_id: model.text(),
  })
  .indexes([{ on: ["customer_id"], unique: true }])

export default SpendOptOut
