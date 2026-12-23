/**
 * The 14 allergens UK law says must be declared (retained EU Regulation
 * 1169/2011, Annex II). The keys are stored; the labels are shown. The
 * storefront keeps a copy in src/lib/util/allergens.ts.
 */
export const ALLERGENS = {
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
} as const

export type AllergenKey = keyof typeof ALLERGENS

export const ALLERGEN_KEYS = Object.keys(ALLERGENS) as AllergenKey[]

export type ProductAllergenInput = {
  contains: AllergenKey[]
  /** Which cereals, e.g. "wheat, barley". The law asks for the cereal by name. */
  cereal_types: string | null
  /** Which nuts, e.g. "almonds, cashews". The law asks for the nut by name. */
  nut_types: string | null
  /** "May contain" warnings: shared kitchen, not an ingredient. */
  may_contain: AllergenKey[]
  ingredients: string | null
}

/** Why the allergen information can't be published as it is, or null. */
export const allergenProblem = (input: ProductAllergenInput): string | null => {
  if (input.contains.includes("gluten") && !input.cereal_types?.trim()) {
    return "Say which cereals contain gluten, for example wheat or barley."
  }
  if (input.contains.includes("tree_nuts") && !input.nut_types?.trim()) {
    return "Say which nuts, for example almonds or cashews."
  }
  const both = ALLERGEN_KEYS.filter(
    (key) => input.contains.includes(key) && input.may_contain.includes(key)
  )
  if (both.length) {
    return `${both.map((key) => ALLERGENS[key]).join(", ")} can't be both "contains" and "may contain".`
  }
  return null
}

/** Allergen names as a customer reads them, e.g. "Cereals containing gluten (wheat)". */
export const describeAllergens = (
  keys: string[],
  details: { cereal_types?: string | null; nut_types?: string | null } = {}
): string[] =>
  ALLERGEN_KEYS.filter((key) => keys.includes(key)).map((key) => {
    const detail =
      key === "gluten"
        ? details.cereal_types
        : key === "tree_nuts"
          ? details.nut_types
          : null
    return detail?.trim()
      ? `${ALLERGENS[key]} (${detail.trim()})`
      : ALLERGENS[key]
  })
