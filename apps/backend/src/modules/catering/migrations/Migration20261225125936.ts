import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261225125936 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "catering_enquiry" drop constraint if exists "catering_enquiry_access_token_unique";`);
    this.addSql(`create table if not exists "catering_enquiry" ("id" text not null, "display_id" serial, "access_token" text not null, "status" text check ("status" in ('new', 'quoted', 'deposit_paid', 'closed')) not null default 'new', "name" text not null, "email" text not null, "phone" text null, "event_type" text not null, "event_date" text not null, "guests" integer not null, "location" text not null, "message" text null, "quote_pence" integer null, "deposit_pence" integer null, "quote_message" text null, "refund_days" integer null, "quoted_at" timestamptz null, "stripe_session_id" text null, "stripe_payment_intent_id" text null, "deposit_paid_pence" integer null, "deposit_paid_at" timestamptz null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "catering_enquiry_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_catering_enquiry_deleted_at" ON "catering_enquiry" ("deleted_at") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE UNIQUE INDEX IF NOT EXISTS "IDX_catering_enquiry_access_token_unique" ON "catering_enquiry" ("access_token") WHERE deleted_at IS NULL;`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_catering_enquiry_status" ON "catering_enquiry" ("status") WHERE deleted_at IS NULL;`);

    this.addSql(`create table if not exists "catering_settings" ("id" text not null, "deposit_percent" integer not null, "refund_days" integer not null, "created_at" timestamptz not null default now(), "updated_at" timestamptz not null default now(), "deleted_at" timestamptz null, constraint "catering_settings_pkey" primary key ("id"));`);
    this.addSql(`CREATE INDEX IF NOT EXISTS "IDX_catering_settings_deleted_at" ON "catering_settings" ("deleted_at") WHERE deleted_at IS NULL;`);
  }

  override async down(): Promise<void> {
    this.addSql(`drop table if exists "catering_enquiry" cascade;`);

    this.addSql(`drop table if exists "catering_settings" cascade;`);
  }

}
