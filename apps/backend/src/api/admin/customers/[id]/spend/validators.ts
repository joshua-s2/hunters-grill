import { z } from "@medusajs/framework/zod"

export const PostAdminCustomerSpendSchema = z.object({ tracked: z.boolean() })
export type PostAdminCustomerSpendType = z.infer<typeof PostAdminCustomerSpendSchema>
