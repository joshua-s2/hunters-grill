import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { getPackingSlipData } from "../../../../../lib/packing-slip/get-data"
import { renderPackingSlip } from "../../../../../lib/packing-slip/render"

/** The order's packing slip, as a page for the admin to print. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const data = await getPackingSlipData(req.scope, req.params.id)
  res.json({ html: renderPackingSlip(data) })
}
