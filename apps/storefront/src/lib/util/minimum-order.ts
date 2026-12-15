/**
 * How far a basket is from the minimum order. Uses the food total after
 * discounts and before delivery, the same figure the backend checks.
 */
export const getMinimumOrder = (
  cart: { item_total?: number | null } | null | undefined,
  minimum: number | null | undefined
) => {
  if (!cart || !minimum) {
    return null
  }
  const value = cart.item_total ?? 0
  // Whole pence, so 30 - 29.9 can't show as 0.10000000000000142.
  const remaining = Math.max(0, Math.round((minimum - value) * 100) / 100)

  return {
    minimum,
    remaining,
    isMet: remaining === 0,
    percent: Math.min(100, Math.round((value / minimum) * 100)),
  }
}
