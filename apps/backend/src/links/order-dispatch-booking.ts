import { defineLink } from "@medusajs/framework/utils"
import OrderModule from "@medusajs/medusa/order"
import ShopRulesModule from "../modules/shop-rules"

// Lets the admin, emails and storefront read an order's dispatch day with
// Query: fields: ["dispatch_booking.dispatch_date"].
export default defineLink(
  OrderModule.linkable.order,
  ShopRulesModule.linkable.dispatchBooking
)
