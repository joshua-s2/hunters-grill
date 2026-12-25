import type { MedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { createCateringEnquiryWorkflow } from "../../../../workflows/catering/create-enquiry"
import type { PostStoreCateringEnquiryType } from "./validators"

export async function POST(
  req: MedusaRequest<PostStoreCateringEnquiryType>,
  res: MedusaResponse
) {
  const { result } = await createCateringEnquiryWorkflow(req.scope).run({
    input: req.validatedBody,
  })
  res.status(201).json({ enquiry: { display_id: result.display_id } })
}
