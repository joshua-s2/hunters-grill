import { MedusaError } from "@medusajs/framework/utils"
import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { useQueryGraphStep } from "@medusajs/medusa/core-flows"
import { allergenProblem, ProductAllergenInput } from "../../lib/allergens"
import { ALLERGENS_MODULE } from "../../modules/allergens"
import AllergensModuleService from "../../modules/allergens/service"

export type SaveProductAllergensInput = ProductAllergenInput & { product_id: string }

/** Refuses information that would mislead a customer with an allergy. */
const validateProductAllergensStep = createStep(
  "validate-product-allergens",
  async (input: SaveProductAllergensInput) => {
    const problem = allergenProblem(input)
    if (problem) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, problem)
    }
    return new StepResponse(undefined)
  }
)

// Medusa types JSON columns as objects; these hold lists of allergen keys.
const asJson = (keys: unknown) => keys as Record<string, unknown>

type Saved = { id: string; previous: Record<string, unknown> | null }

/** Creates or replaces the product's allergen row. Undone by restoring the old one. */
const upsertProductAllergensStep = createStep(
  "upsert-product-allergens",
  async (input: SaveProductAllergensInput, { container }) => {
    const service: AllergensModuleService = container.resolve(ALLERGENS_MODULE)
    const [existing] = await service.listProductAllergens({ product_id: input.product_id })
    const data = {
      product_id: input.product_id,
      contains: asJson([...new Set(input.contains)]),
      cereal_types: input.contains.includes("gluten") ? input.cereal_types?.trim() || null : null,
      nut_types: input.contains.includes("tree_nuts") ? input.nut_types?.trim() || null : null,
      may_contain: asJson([...new Set(input.may_contain)]),
      ingredients: input.ingredients?.trim() || null,
    }

    if (existing) {
      const saved = await service.updateProductAllergens({ id: existing.id, ...data })
      return new StepResponse(saved, { id: existing.id, previous: { ...existing } } as Saved)
    }
    const saved = await service.createProductAllergens(data)
    return new StepResponse(saved, { id: saved.id, previous: null } as Saved)
  },
  async (saved, { container }) => {
    if (!saved) {
      return
    }
    const service: AllergensModuleService = container.resolve(ALLERGENS_MODULE)
    if (saved.previous) {
      const { contains, cereal_types, nut_types, may_contain, ingredients } =
        saved.previous as any
      await service.updateProductAllergens({
        id: saved.id,
        contains,
        cereal_types,
        nut_types,
        may_contain,
        ingredients,
      })
    } else {
      await service.deleteProductAllergens(saved.id)
    }
  }
)

export const saveProductAllergensWorkflowId = "save-product-allergens"

/** Publishes a product's allergens and ingredients (admin). */
export const saveProductAllergensWorkflow = createWorkflow(
  saveProductAllergensWorkflowId,
  (input: SaveProductAllergensInput) => {
    // Fails with "not found" for a product that doesn't exist.
    useQueryGraphStep({
      entity: "product",
      fields: ["id"],
      filters: { id: input.product_id },
      options: { throwIfKeyNotFound: true },
    })
    validateProductAllergensStep(input)
    return new WorkflowResponse(upsertProductAllergensStep(input))
  }
)
