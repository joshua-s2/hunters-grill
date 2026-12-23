import { z } from "@medusajs/framework/zod"
import { ALLERGEN_KEYS, AllergenKey } from "../../../../../lib/allergens"

const allergenKey = z.enum(ALLERGEN_KEYS as [AllergenKey, ...AllergenKey[]])
const optionalText = (max: number) =>
  z.string().trim().max(max).nullable().optional().transform((value) => value || null)

export const PostAdminProductAllergensSchema = z.object({
  contains: z.array(allergenKey),
  cereal_types: optionalText(200),
  nut_types: optionalText(200),
  may_contain: z.array(allergenKey),
  ingredients: optionalText(3000),
})

export type PostAdminProductAllergensType = z.infer<typeof PostAdminProductAllergensSchema>
