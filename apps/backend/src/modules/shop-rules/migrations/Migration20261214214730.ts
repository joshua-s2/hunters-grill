import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261214214730 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "dispatch_booking" drop constraint if exists "dispatch_booking_order_id_unique";`);
    this.addSql(`create table if not exists "dispatch_booking" ("id" text not null, "order_id" text not null, "dispatch_date" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "dispatch_booking_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_dispatch_booking_deleted_at" ON "dispatch_booking" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_dispatch_booking_order_id_unique" ON "dispatch_booking" ("order_id") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_dispatch_booking_dispatch_date" ON "dispatch_booking" ("dispatch_date") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "shop_settings" ("id" text not null, "min_order_amount" numeric not null, "excluded_postcodes" text[] not null, "dispatch_weekdays" text[] not null, "cutoff_hour" integer not null, "lead_days" integer not null, "daily_order_cap" integer not null, "closed_dates" text[] not null, "booking_horizon_days" integer not null, "raw_min_order_amount" jsonb not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "shop_settings_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_shop_settings_deleted_at" ON "shop_settings" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "dispatch_booking" cascade;`);

    this.addSql(`drop table if exists "shop_settings" cascade;`);
  }

}
