import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"

/** Products with no allergen information yet, for the launch checklist. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const { data: products } = await query.graph({
    entity: "product",
    fields: ["id", "title", "status", "product_allergens.id"],
    pagination: { take: 1000, order: { title: "ASC" } },
  })

  const missing = products
    .filter((product: any) => !product.product_allergens?.id)
    .map((product: any) => ({ id: product.id, title: product.title, status: product.status }))

  res.json({ products: missing, count: missing.length, total: products.length })
}
