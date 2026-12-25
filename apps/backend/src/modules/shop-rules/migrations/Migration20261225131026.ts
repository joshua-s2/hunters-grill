import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261225131026 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "shop_settings" alter column "daily_order_cap" type integer using ("daily_order_cap"::integer);`);
    this.addSql(`alter table if exists "shop_settings" alter column "daily_order_cap" drop not null;`);

    // The business's answers of December 2026, replacing the values saved from
    // the old defaults: no daily limit, and orders before the cut-off go out
    // the same day. Anything the business chose itself is left alone.
    this.addSql(`update "shop_settings" set "daily_order_cap" = null where "daily_order_cap" = 100;`);
    this.addSql(`update "shop_settings" set "lead_days" = 0 where "lead_days" = 1;`);
  }

  override async down(): Promise<void> {
    this.addSql(`update "shop_settings" set "daily_order_cap" = 100 where "daily_order_cap" is null;`);
    this.addSql(`alter table if exists "shop_settings" alter column "daily_order_cap" type integer using ("daily_order_cap"::integer);`);
    this.addSql(`alter table if exists "shop_settings" alter column "daily_order_cap" set not null;`);
  }

}
