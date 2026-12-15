import type { ExecArgs } from "@medusajs/framework/types"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { updateRegionsWorkflow } from "@medusajs/medusa/core-flows"

const STRIPE = "pp_stripe_stripe"

/**
 * Makes Stripe the only way to pay in every region. Run once per database,
 * after STRIPE_API_KEY is set:
 *
 *   npx medusa exec ./src/scripts/use-stripe-only.ts
 *
 * This also removes "Manual Payment" (pp_system_default), which places orders
 * without taking any money and must never be on in production.
 */
export default async function useStripeOnly({ container }: ExecArgs) {
  const logger = container.resolve(ContainerRegistrationKeys.LOGGER)
  const query = container.resolve(ContainerRegistrationKeys.QUERY)

  const { data: providers } = await query.graph({
    entity: "payment_provider",
    fields: ["id", "is_enabled"],
    filters: { id: STRIPE },
  })
  if (!providers[0]?.is_enabled) {
    logger.error("Stripe isn't loaded. Set STRIPE_API_KEY in .env first. Nothing was changed.")
    return
  }

  const { data: regions } = await query.graph({
    entity: "region",
    fields: ["id", "name"],
  })
  await updateRegionsWorkflow(container).run({
    input: {
      selector: { id: regions.map((region) => region.id) },
      update: { payment_providers: [STRIPE] },
    },
  })
  logger.info(`Stripe is now the only payment method in: ${regions.map((r) => r.name).join(", ")}`)
}
