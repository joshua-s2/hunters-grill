import { z } from "@medusajs/framework/zod"

export const GetStorePostcodeCheckSchema = z.object({
  postcode: z.string().trim().min(2).max(10),
})

export type GetStorePostcodeCheckType = z.infer<typeof GetStorePostcodeCheckSchema>
