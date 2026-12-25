import { z } from "@medusajs/framework/zod"
import { isValidRule, WEEKDAYS } from "../../../lib/checkout-rules"

const isoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD")

export const PostAdminShopRulesSchema = z.object({
  min_order_amount: z.number().min(0),
  excluded_postcodes: z
    .array(z.string().trim().toUpperCase())
    .refine((rules) => rules.every(isValidRule), {
      message: "Each entry must be an area (BT), a district (PA20) or a range in one area (IV41-IV49)",
    }),
  dispatch_weekdays: z.array(z.enum(WEEKDAYS)).min(1),
  cutoff_hour: z.number().int().min(0).max(23),
  lead_days: z.number().int().min(0).max(14),
  daily_order_cap: z.number().int().min(1).nullable(),
  closed_dates: z.array(isoDate),
  booking_horizon_days: z.number().int().min(1).max(90),
})

export type PostAdminShopRulesType = z.infer<typeof PostAdminShopRulesSchema>
