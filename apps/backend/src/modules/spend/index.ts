import { Module } from "@medusajs/framework/utils"
import SpendModuleService from "./service"

export const SPEND_MODULE = "spend"

export default Module(SPEND_MODULE, {
  service: SpendModuleService,
})
