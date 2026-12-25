import { z } from "@medusajs/framework/zod"
import { addDays, CATERING_EVENT_TYPE_KEYS, isRealDate, ukToday } from "../../../../lib/catering"

const optionalText = (max: number) =>
  z.string().trim().max(max).nullish().transform((value) => value || null)

export const PostStoreCateringEnquirySchema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().max(254).pipe(z.email()),
  phone: optionalText(30),
  event_type: z.enum(CATERING_EVENT_TYPE_KEYS),
  event_date: z
    .string()
    .refine(isRealDate, "Use a real date")
    .refine((date) => date > ukToday(), "The event must be after today")
    .refine((date) => date <= addDays(ukToday(), 3 * 365), "That date is too far ahead"),
  guests: z.number().int().min(1).max(5000),
  location: z.string().trim().min(2).max(200),
  message: optionalText(2000),
})

export type PostStoreCateringEnquiryType = z.infer<typeof PostStoreCateringEnquirySchema>
