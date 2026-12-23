import { Module } from "@medusajs/framework/utils"
import AllergensModuleService from "./service"

export const ALLERGENS_MODULE = "allergens"

export default Module(ALLERGENS_MODULE, {
  service: AllergensModuleService,
})
