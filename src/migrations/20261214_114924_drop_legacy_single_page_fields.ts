import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_categories_kind" AS ENUM('post', 'project');
  CREATE TYPE "public"."enum_categories_icon" AS ENUM('article', 'stack', 'device-mobile', 'database', 'lightning', 'terminal-window', 'globe', 'cpu', 'code', 'rocket-launch', 'shield-check', 'puzzle-piece', 'brush', 'chart-line-up');
  CREATE TABLE "categories" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"slug" varchar NOT NULL,
  	"kind" "enum_categories_kind" DEFAULT 'post' NOT NULL,
  	"icon" "enum_categories_icon" DEFAULT 'article',
  	"description" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "site_settings" ALTER COLUMN "work_eyebrow" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "work_title" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "writing_eyebrow" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "writing_title" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "writing_search_placeholder" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "contact_eyebrow" DROP DEFAULT;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "categories_id" integer;
  CREATE UNIQUE INDEX "categories_slug_idx" ON "categories" USING btree ("slug");
  CREATE INDEX "categories_updated_at_idx" ON "categories" USING btree ("updated_at");
  CREATE INDEX "categories_created_at_idx" ON "categories" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_categories_fk" FOREIGN KEY ("categories_id") REFERENCES "public"."categories"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_categories_id_idx" ON "payload_locked_documents_rels" USING btree ("categories_id");
  ALTER TABLE "projects" DROP COLUMN "category";
  ALTER TABLE "posts" DROP COLUMN "tag";
  ALTER TABLE "site_settings" DROP COLUMN "hero_title_plain";
  ALTER TABLE "site_settings" DROP COLUMN "hero_title_accent";
  ALTER TABLE "site_settings" DROP COLUMN "hero_title_rest";
  ALTER TABLE "site_settings" DROP COLUMN "hero_cta_label";
  ALTER TABLE "site_settings" DROP COLUMN "capabilities_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "capabilities_title";
  ALTER TABLE "site_settings" DROP COLUMN "capabilities_intro";
  ALTER TABLE "site_settings" DROP COLUMN "footer_note";
  ALTER TABLE "site_settings" DROP COLUMN "craft";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "categories" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "categories" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_categories_fk";
  
  DROP INDEX "payload_locked_documents_rels_categories_id_idx";
  ALTER TABLE "site_settings" ALTER COLUMN "writing_eyebrow" SET DEFAULT '02 — Engineering Journal';
  ALTER TABLE "site_settings" ALTER COLUMN "writing_title" SET DEFAULT 'Technical Writeups';
  ALTER TABLE "site_settings" ALTER COLUMN "writing_search_placeholder" SET DEFAULT 'Filter articles...';
  ALTER TABLE "site_settings" ALTER COLUMN "work_eyebrow" SET DEFAULT '01 — Selected Work';
  ALTER TABLE "site_settings" ALTER COLUMN "work_title" SET DEFAULT 'Projects & Case Studies';
  ALTER TABLE "site_settings" ALTER COLUMN "contact_eyebrow" SET DEFAULT '04 — Contact';
  ALTER TABLE "projects" ADD COLUMN "category" varchar NOT NULL;
  ALTER TABLE "posts" ADD COLUMN "tag" varchar NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "hero_title_plain" varchar NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "hero_title_accent" varchar NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "hero_title_rest" varchar NOT NULL;
  ALTER TABLE "site_settings" ADD COLUMN "hero_cta_label" varchar DEFAULT 'Selected Case Studies';
  ALTER TABLE "site_settings" ADD COLUMN "capabilities_eyebrow" varchar DEFAULT '03 — Toolkit';
  ALTER TABLE "site_settings" ADD COLUMN "capabilities_title" varchar DEFAULT 'Capabilities';
  ALTER TABLE "site_settings" ADD COLUMN "capabilities_intro" varchar DEFAULT 'Core technologies I use to take web and mobile software from architecture to store release.';
  ALTER TABLE "site_settings" ADD COLUMN "footer_note" varchar DEFAULT 'Press ⌘K to quick-jump';
  ALTER TABLE "site_settings" ADD COLUMN "craft" varchar;
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "categories_id";
  DROP TYPE "public"."enum_categories_kind";
  DROP TYPE "public"."enum_categories_icon";`)
}
