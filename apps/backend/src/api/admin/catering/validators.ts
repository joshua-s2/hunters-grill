import { z } from "@medusajs/framework/zod"
import { CATERING_STATUSES } from "../../../lib/catering"

export const GetAdminCateringEnquiriesSchema = z.object({
  status: z.enum(CATERING_STATUSES).optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})
export type GetAdminCateringEnquiriesType = z.infer<typeof GetAdminCateringEnquiriesSchema>

export const PostAdminCateringQuoteSchema = z.object({
  total_pence: z.number().int().min(1).max(100_000_00),
  deposit_pence: z.number().int().min(1).max(100_000_00),
  message: z.string().trim().max(4000).nullish(),
})
export type PostAdminCateringQuoteType = z.infer<typeof PostAdminCateringQuoteSchema>

export const PostAdminCateringStatusSchema = z.object({
  action: z.enum(["close", "reopen"]),
})
export type PostAdminCateringStatusType = z.infer<typeof PostAdminCateringStatusSchema>

export const PostAdminCateringSettingsSchema = z.object({
  deposit_percent: z.number().int().min(1).max(100),
  refund_days: z.number().int().min(0).max(365),
  balance_days: z.number().int().min(0).max(365),
})
export type PostAdminCateringSettingsType = z.infer<typeof PostAdminCateringSettingsSchema>
