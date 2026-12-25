import { model } from "@medusajs/framework/utils"

/**
 * One customer's total for one year. Always worked out again from their orders,
 * never added to, so it can't drift. See src/lib/spend.ts.
 */
const CustomerYearSpend = model
  .define("customer_year_spend", {
    id: model.id({ prefix: "spend" }).primaryKey(),
    customer_id: model.text(),
    year: model.number(),
    spent_pence: model.number(),
    order_count: model.number(),
  })
  .indexes([{ on: ["customer_id", "year"], unique: true }, { on: ["year", "spent_pence"] }])

export default CustomerYearSpend
