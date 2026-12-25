import { MedusaService } from "@medusajs/framework/utils"
import CustomerYearSpend from "./models/customer-year-spend"

class SpendModuleService extends MedusaService({ CustomerYearSpend }) {}

export default SpendModuleService
