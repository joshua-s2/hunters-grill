import { describe, expect, it } from "@jest/globals"
import { ALLERGEN_KEYS, allergenProblem, describeAllergens } from "../allergens"
import type { ProductAllergenInput } from "../allergens"

const input = (
  overrides: Partial<ProductAllergenInput> = {}
): ProductAllergenInput => ({
  contains: [],
  cereal_types: null,
  nut_types: null,
  may_contain: [],
  ingredients: null,
  ...overrides,
})

describe("ALLERGEN_KEYS", () => {
  it("lists the 14 major allergens", () => {
    expect(ALLERGEN_KEYS).toHaveLength(14)
  })
})

describe("allergenProblem", () => {
  it("accepts a product with no allergens", () => {
    expect(allergenProblem(input())).toBeNull()
  })

  it("asks which cereals when gluten is listed", () => {
    expect(allergenProblem(input({ contains: ["gluten"] }))).toMatch(
      /which cereals/
    )
    expect(
      allergenProblem(input({ contains: ["gluten"], cereal_types: "  " }))
    ).toMatch(/which cereals/)
    expect(
      allergenProblem(input({ contains: ["gluten"], cereal_types: "wheat" }))
    ).toBeNull()
  })

  it("asks which nuts when tree nuts are listed", () => {
    expect(allergenProblem(input({ contains: ["tree_nuts"] }))).toMatch(
      /which nuts/
    )
    expect(
      allergenProblem(input({ contains: ["tree_nuts"], nut_types: "cashews" }))
    ).toBeNull()
  })

  it("does not need cereal or nut names for may-contain warnings", () => {
    expect(
      allergenProblem(input({ may_contain: ["gluten", "tree_nuts"] }))
    ).toBeNull()
  })

  it("rejects an allergen in both lists", () => {
    expect(
      allergenProblem(
        input({
          contains: ["peanuts", "sesame"],
          may_contain: ["sesame", "peanuts"],
        })
      )
    ).toBe(`Peanuts, Sesame can't be both "contains" and "may contain".`)
  })
})

describe("describeAllergens", () => {
  it("uses the legal order and names cereals and nuts", () => {
    expect(
      describeAllergens(["tree_nuts", "milk", "gluten"], {
        cereal_types: " wheat ",
        nut_types: "almonds",
      })
    ).toEqual([
      "Cereals containing gluten (wheat)",
      "Milk",
      "Tree nuts (almonds)",
    ])
  })

  it("leaves out unknown keys and blank details", () => {
    expect(
      describeAllergens(["gluten", "chocolate"], { cereal_types: "" })
    ).toEqual(["Cereals containing gluten"])
  })
})
