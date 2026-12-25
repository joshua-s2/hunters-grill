/**
 * What customers spend in a calendar year, for a future reward. Only orders
 * placed while signed in to an account count, never guest orders.
 */

export type SpendOrder = {
  id: string
  status?: string | null
  is_draft_order?: boolean | null
  /** Payments are positive and refunds negative, in pounds. */
  transactions?: ({ amount?: unknown } | null)[] | null
}

/** The UK is on GMT at new year, so UTC gives the right year. */
export const spendYear = (placedAt: string | Date): number => new Date(placedAt).getUTCFullYear()

export const yearRange = (year: number) => ({
  $gte: new Date(Date.UTC(year, 0, 1)),
  $lt: new Date(Date.UTC(year + 1, 0, 1)),
})

/**
 * Money paid less money refunded, including delivery. `claimedIds` are orders
 * moved into the account after they were placed: those began as someone
 * else's, usually a guest's, so they don't count.
 */
export const totalSpend = (orders: SpendOrder[], claimedIds: Set<string>) => {
  let spent_pence = 0
  let order_count = 0
  for (const order of orders) {
    if (order.status === "canceled" || order.is_draft_order || claimedIds.has(order.id)) {
      continue
    }
    const paid = (order.transactions ?? []).reduce(
      (sum, transaction) => sum + Math.round(Number(transaction?.amount ?? 0) * 100),
      0
    )
    if (paid > 0) {
      spent_pence += paid
      order_count += 1
    }
  }
  return { spent_pence, order_count }
}
