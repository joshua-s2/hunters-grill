import { HttpTypes } from "@medusajs/types"

/**
 * The 14 allergens UK law says must be declared. Mirrors ALLERGENS in the
 * backend's src/lib/allergens.ts: keep the two in step.
 */
const ALLERGENS: Record<string, string> = {
  celery: "Celery",
  gluten: "Cereals containing gluten",
  crustaceans: "Crustaceans",
  eggs: "Eggs",
  fish: "Fish",
  lupin: "Lupin",
  milk: "Milk",
  molluscs: "Molluscs",
  mustard: "Mustard",
  peanuts: "Peanuts",
  sesame: "Sesame",
  soya: "Soya",
  sulphites: "Sulphur dioxide and sulphites",
  tree_nuts: "Tree nuts",
}

/** Their names, for the allergens page. */
export const ALLERGEN_NAMES = Object.values(ALLERGENS)

type ProductAllergens = {
  contains: string[]
  cereal_types: string | null
  nut_types: string | null
  may_contain: string[]
  ingredients: string | null
}

export type AllergenInfo = {
  /** e.g. ["Cereals containing gluten (wheat)", "Peanuts"] */
  contains: string[]
  mayContain: string[]
  ingredients: string | null
}

const names = (keys: unknown, info: Partial<ProductAllergens>) =>
  Object.keys(ALLERGENS)
    .filter((key) => Array.isArray(keys) && keys.includes(key))
    .map((key) => {
      const detail =
        key === "gluten" ? info.cereal_types : key === "tree_nuts" ? info.nut_types : null
      return detail?.trim() ? `${ALLERGENS[key]} (${detail.trim()})` : ALLERGENS[key]
    })

/**
 * The product's published allergen information, or null when there is none.
 * Null must never be shown as "no allergens": it means nobody has said yet.
 */
export const getAllergenInfo = (product: HttpTypes.StoreProduct): AllergenInfo | null => {
  const info = (product as { product_allergens?: ProductAllergens | null }).product_allergens
  if (!info) {
    return null
  }
  return {
    contains: names(info.contains, info),
    mayContain: names(info.may_contain, info),
    ingredients: info.ingredients?.trim() || null,
  }
}

/** Ask the backend for the allergen fields along with a product. */
export const ALLERGEN_FIELDS = "*product_allergens"
