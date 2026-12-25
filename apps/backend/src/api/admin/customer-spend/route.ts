import type { AuthenticatedMedusaRequest, MedusaResponse } from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { SPEND_MODULE } from "../../../modules/spend"
import type SpendModuleService from "../../../modules/spend/service"
import type { GetAdminCustomerSpendType } from "./validators"

/** Customers by what they spent in a year, highest first. */
export async function GET(req: AuthenticatedMedusaRequest, res: MedusaResponse) {
  const { year, min_pence, limit, offset } = req.validatedQuery as GetAdminCustomerSpendType
  const service: SpendModuleService = req.scope.resolve(SPEND_MODULE)
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)

  const [totals, count] = await service.listAndCountCustomerYearSpends(
    { year, spent_pence: { $gte: Math.max(1, min_pence) } },
    { order: { spent_pence: "DESC", id: "ASC" }, take: limit, skip: offset }
  )
  const { data: customers } = totals.length
    ? await query.graph({
        entity: "customer",
        fields: ["id", "email", "first_name", "last_name"],
        filters: { id: totals.map(({ customer_id }) => customer_id) },
      })
    : { data: [] }
  const byId = new Map(customers.map((customer) => [customer.id, customer]))

  res.json({
    customers: totals.map(({ customer_id, spent_pence, order_count }) => ({
      customer_id,
      spent_pence,
      order_count,
      /** Null once the account has been deleted. */
      customer: byId.get(customer_id) ?? null,
    })),
    count,
    limit,
    offset,
  })
}
