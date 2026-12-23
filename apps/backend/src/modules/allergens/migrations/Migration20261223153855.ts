import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261223153855 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "product_allergens" drop constraint if exists "product_allergens_product_id_unique";`);
    this.addSql(`create table if not exists "product_allergens" ("id" text not null, "product_id" text not null, "contains" jsonb not null, "cereal_types" text null, "nut_types" text null, "may_contain" jsonb not null, "ingredients" text null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "product_allergens_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_product_allergens_deleted_at" ON "product_allergens" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_product_allergens_product_id_unique" ON "product_allergens" ("product_id") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "product_allergens" cascade;`);
  }

}
