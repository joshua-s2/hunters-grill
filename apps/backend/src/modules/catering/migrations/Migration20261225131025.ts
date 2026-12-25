import { Migration } from "@medusajs/framework/mikro-orm/migrations";

export class Migration20261225131025 extends Migration {

  override async up(): Promise<void> {
    this.addSql(`alter table if exists "catering_enquiry" add column if not exists "balance_days" integer null;`);

    this.addSql(`alter table if exists "catering_settings" add column if not exists "balance_days" integer not null default 14;`);
  }

  override async down(): Promise<void> {
    this.addSql(`alter table if exists "catering_enquiry" drop column if exists "balance_days";`);

    this.addSql(`alter table if exists "catering_settings" drop column if exists "balance_days";`);
  }

}
