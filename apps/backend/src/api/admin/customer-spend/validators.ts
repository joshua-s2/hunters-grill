import { z } from "@medusajs/framework/zod"

export const GetAdminCustomerSpendSchema = z.object({
  year: z.coerce.number().int().min(2000).max(2100),
  min_pence: z.coerce.number().int().min(0).default(0),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  offset: z.coerce.number().int().min(0).default(0),
})
export type GetAdminCustomerSpendType = z.infer<typeof GetAdminCustomerSpendSchema>
