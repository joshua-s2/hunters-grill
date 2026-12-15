import { HttpTypes } from "@medusajs/types"

/** "200g" for a product sold in one size, "200g / 500g" for several. */
export const getPackSizes = (product: HttpTypes.StoreProduct): string | null =>
  [...new Set((product.variants ?? []).map((v) => v.title).filter(Boolean))]
    // "Standard" is the stand-in until the real pack size is known.
    .filter((title) => title !== "Standard")
    .join(" / ") || null
