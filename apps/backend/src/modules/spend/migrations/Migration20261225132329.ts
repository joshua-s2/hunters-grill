import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261225132329 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "customer_year_spend" drop constraint if exists "customer_year_spend_customer_id_year_unique";`);
    this.addSql(`create table if not exists "customer_year_spend" ("id" text not null, "customer_id" text not null, "year" integer not null, "spent_pence" integer not null, "order_count" integer not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "customer_year_spend_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_customer_year_spend_deleted_at" ON "customer_year_spend" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_customer_year_spend_customer_id_year_unique" ON "customer_year_spend" ("customer_id", "year") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_customer_year_spend_year_spent_pence" ON "customer_year_spend" ("year", "spent_pence") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "customer_year_spend" cascade;`);
  }

}
