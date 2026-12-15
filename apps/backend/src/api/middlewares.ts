import {
  configureStoreSearch,
  defineMiddlewares,
  validateAndTransformBody,
  validateAndTransformQuery,
} from "@medusajs/framework/http"
import { PostAdminShopRulesSchema } from "./admin/shop-rules/validators"
import { GetStorePostcodeCheckSchema } from "./store/shop-rules/postcode-check/validators"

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
