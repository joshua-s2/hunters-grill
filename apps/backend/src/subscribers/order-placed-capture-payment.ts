import type { SubscriberArgs, SubscriberConfig } from "@medusajs/framework"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { capturePaymentWorkflow } from "@medusajs/medusa/core-flows"

/**
 * Charges the card once the order exists. Checkout only places a hold, so a
 * refused order never takes the customer's money.
 *
 * If this fails, the payment stays "Authorized" in Medusa Admin, where it can
 * be captured by hand. Card holds lapse after about 7 days.
 */
export default async function capturePaymentOnOrderPlaced({
  event: { data },
  container,
}: SubscriberArgs<{ id: string }>) {
  const query = container.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [order],
  } = await query.graph({
    entity: "order",
    fields: [
      "id",
      "display_id",
      "payment_collections.payments.id",
      "payment_collections.payments.provider_id",
      "payment_collections.payments.captured_at",
      "payment_collections.payments.canceled_at",
    ],
    filters: { id: data.id },
  })

  const held = (order?.payment_collections ?? [])
    .flatMap((collection) => collection?.payments ?? [])
    .filter(
      (payment) =>
        payment?.provider_id?.startsWith("pp_stripe") &&
        !payment.captured_at &&
        !payment.canceled_at
    )

  for (const payment of held) {
    try {
      await capturePaymentWorkflow(container).run({
        input: { payment_id: payment!.id },
      })
    } catch (error) {
      container
        .resolve(ContainerRegistrationKeys.LOGGER)
        .error(
          `Order #${order.display_id}: the card is held but could not be charged. It will be retried; if it still shows as Authorized in the admin, capture it there.`
        )
      // Rethrown so the event bus retries.
      throw error
    }
  }
}

export const config: SubscriberConfig = {
  event: "order.placed",
}
