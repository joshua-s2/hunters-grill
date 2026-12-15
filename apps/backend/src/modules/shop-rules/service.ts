import { MedusaService } from "@medusajs/framework/utils"
import {
  DEFAULT_SHOP_RULES,
  ShopRules,
  Weekday,
} from "../../lib/checkout-rules"
import DispatchBooking from "./models/dispatch-booking"
import ShopSettings from "./models/shop-settings"

class ShopRulesModuleService extends MedusaService({
  ShopSettings,
  DispatchBooking,
}) {
  /** Current rules, falling back to the defaults until the business saves its own. */
  async getRules(): Promise<ShopRules> {
    const [settings] = await this.listShopSettings({}, { take: 1 })
    if (!settings) {
      return { ...DEFAULT_SHOP_RULES }
    }
    return {
      min_order_amount: Number(settings.min_order_amount),
      excluded_postcodes: settings.excluded_postcodes,
      dispatch_weekdays: settings.dispatch_weekdays as Weekday[],
      cutoff_hour: settings.cutoff_hour,
      lead_days: settings.lead_days,
      daily_order_cap: settings.daily_order_cap,
      closed_dates: settings.closed_dates,
      booking_horizon_days: settings.booking_horizon_days,
    }
  }

  /** Saves a full set of rules, creating the settings row on first save. */
  async saveRules(rules: ShopRules): Promise<ShopRules> {
    const [existing] = await this.listShopSettings({}, { take: 1 })
    if (existing) {
      await this.updateShopSettings({ id: existing.id, ...rules })
    } else {
      await this.createShopSettings(rules)
    }
    return this.getRules()
  }

  /** Number of orders already booked on each of the given dates. */
  async countBookingsByDate(dates: string[]): Promise<Record<string, number>> {
    if (!dates.length) {
      return {}
    }
    const bookings = await this.listDispatchBookings(
      { dispatch_date: dates },
      { select: ["dispatch_date"] }
    )
    const counts: Record<string, number> = {}
    for (const booking of bookings) {
      counts[booking.dispatch_date] = (counts[booking.dispatch_date] ?? 0) + 1
    }
    return counts
  }
}

export default ShopRulesModuleService
