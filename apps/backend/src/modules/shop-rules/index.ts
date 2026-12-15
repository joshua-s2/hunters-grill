import { Module } from "@medusajs/framework/utils"
import ShopRulesModuleService from "./service"

export const SHOP_RULES_MODULE = "shop_rules"

export default Module(SHOP_RULES_MODULE, {
  service: ShopRulesModuleService,
})
