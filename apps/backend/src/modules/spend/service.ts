import { MedusaService } from "@medusajs/framework/utils"
import CustomerYearSpend from "./models/customer-year-spend"
import SpendOptOut from "./models/spend-opt-out"

class SpendModuleService extends MedusaService({ CustomerYearSpend, SpendOptOut }) {
  async isOptedOut(customerId: string): Promise<boolean> {
    const [optOut] = await this.listSpendOptOuts({ customer_id: customerId }, { take: 1 })
    return !!optOut
  }
}

export default SpendModuleService
