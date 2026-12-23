import {
  allowFields,
  configureStoreSearch,
  defineMiddlewares,
  type MedusaNextFunction,
  type MedusaRequest,
  type MedusaResponse,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import { assertOrderNote } from "../lib/order-note"
import { PostAdminProductAllergensSchema } from "./admin/products/[id]/allergens/validators"
import { PostAdminShopRulesSchema } from "./admin/shop-rules/validators"
import { GetStorePostcodeCheckSchema } from "./store/shop-rules/postcode-check/validators"

const checkOrderNote = (req: MedusaRequest, _res: MedusaResponse, next: MedusaNextFunction) => {
  try {
    assertOrderNote(req.body)
    next()
  } catch (error) {
    next(error)
  }
}

export default defineMiddlewares({
  routes: [
    // The product index declares filterable `status` and `sales_channel_ids`, so
    // the route narrows it to published products in the key's sales channels.
    {
      method: ["POST"],
      matcher: "/store/search",
      middlewares: [
        configureStoreSearch({
          allowed_indexes: {
            product: true,
          },
        }),
      ],
    },
    // Store routes silently drop fields they don't know, so without this the
    // storefront can't show a customer the day their order is sent, or the
    // note they left (in metadata). No `method` here: with one, this would run
    // after Medusa has already dropped the field.
    {
      matcher: "/store/orders/:id",
      middlewares: [allowFields("dispatch_booking.dispatch_date", "metadata")],
    },
    // The storefront shows each product's allergens. As above, no `method`.
    {
      matcher: "/store/products",
      middlewares: [allowFields("product_allergens", "product_allergens.*")],
    },
    {
      matcher: "/store/products/:id",
      middlewares: [allowFields("product_allergens", "product_allergens.*")],
    },
    // The customer's note to the kitchen lives in cart metadata.
    {
      method: ["POST"],
      matcher: "/store/carts",
      middlewares: [checkOrderNote],
    },
    {
      method: ["POST"],
      matcher: "/store/carts/:id",
      middlewares: [checkOrderNote],
    },
    {
      method: ["POST"],
      matcher: "/admin/products/:id/allergens",
      middlewares: [validateAndTransformBody(PostAdminProductAllergensSchema)],
    },
    {
      method: ["POST"],
      matcher: "/admin/shop-rules",
      middlewares: [validateAndTransformBody(PostAdminShopRulesSchema)],
    },
    {
      method: ["GET"],
      matcher: "/store/shop-rules/postcode-check",
      middlewares: [validateAndTransformQuery(GetStorePostcodeCheckSchema, {})],
    },
  ],
})
