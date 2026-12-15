import {
  createStep,
  createWorkflow,
  StepResponse,
  WorkflowResponse,
} from "@medusajs/framework/workflows-sdk"
import { ShopRules } from "../../lib/checkout-rules"
import { SHOP_RULES_MODULE } from "../../modules/shop-rules"
import ShopRulesModuleService from "../../modules/shop-rules/service"

export const saveShopRulesStepId = "save-shop-rules"

const saveShopRulesStep = createStep(
  saveShopRulesStepId,
  async (rules: ShopRules, { container }) => {
    const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
    const previous = await service.getRules()
    const saved = await service.saveRules(rules)
    return new StepResponse(saved, previous)
  },
  async (previous, { container }) => {
    if (!previous) {
      return
    }
    const service: ShopRulesModuleService = container.resolve(SHOP_RULES_MODULE)
    await service.saveRules(previous)
  }
)

export const updateShopRulesWorkflowId = "update-shop-rules"

/** Replaces the shop's checkout rules (admin settings). */
export const updateShopRulesWorkflow = createWorkflow(
  updateShopRulesWorkflowId,
  (input: ShopRules) => {
    const rules = saveShopRulesStep(input)
    return new WorkflowResponse(rules)
  }
)
