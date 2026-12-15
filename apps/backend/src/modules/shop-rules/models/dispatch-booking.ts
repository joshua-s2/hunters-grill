import { model } from "@medusajs/framework/utils"

/**
 * The day an order goes out with DPD. One row per order; counting rows per
 * date enforces the daily order cap.
 */
const DispatchBooking = model
  .define("dispatch_booking", {
    id: model.id({ prefix: "dispbk" }).primaryKey(),
    order_id: model.text(),
    dispatch_date: model.text(),
  })
  .indexes([
    { on: ["order_id"], unique: true },
    { on: ["dispatch_date"] },
  ])

export default DispatchBooking
