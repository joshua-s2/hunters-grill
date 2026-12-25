import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261225140342 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "spend_opt_out" drop constraint if exists "spend_opt_out_customer_id_unique";`);
    this.addSql(`create table if not exists "spend_opt_out" ("id" text not null, "customer_id" text not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "spend_opt_out_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_spend_opt_out_deleted_at" ON "spend_opt_out" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_spend_opt_out_customer_id_unique" ON "spend_opt_out" ("customer_id") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "spend_opt_out" cascade;`);
  }

}
