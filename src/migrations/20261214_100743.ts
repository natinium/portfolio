import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "projects" ALTER COLUMN "cover_image_id" SET NOT NULL;
  ALTER TABLE "posts" ADD COLUMN "cover_image_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "hero_cta_label" varchar DEFAULT 'Selected Case Studies';
  ALTER TABLE "site_settings" ADD COLUMN "work_eyebrow" varchar DEFAULT '01 — Selected Work';
  ALTER TABLE "site_settings" ADD COLUMN "work_title" varchar DEFAULT 'Projects & Case Studies';
  ALTER TABLE "site_settings" ADD COLUMN "writing_eyebrow" varchar DEFAULT '02 — Engineering Journal';
  ALTER TABLE "site_settings" ADD COLUMN "writing_title" varchar DEFAULT 'Technical Writeups';
  ALTER TABLE "site_settings" ADD COLUMN "writing_search_placeholder" varchar DEFAULT 'Filter articles...';
  ALTER TABLE "site_settings" ADD COLUMN "capabilities_eyebrow" varchar DEFAULT '03 — Toolkit';
  ALTER TABLE "site_settings" ADD COLUMN "capabilities_title" varchar DEFAULT 'Capabilities';
  ALTER TABLE "site_settings" ADD COLUMN "capabilities_intro" varchar DEFAULT 'Core technologies I use to take web and mobile software from architecture to store release.';
  ALTER TABLE "site_settings" ADD COLUMN "contact_eyebrow" varchar DEFAULT '04 — Contact';
  ALTER TABLE "site_settings" ADD COLUMN "footer_note" varchar DEFAULT 'Press ⌘K to quick-jump';
  ALTER TABLE "posts" ADD CONSTRAINT "posts_cover_image_id_media_id_fk" FOREIGN KEY ("cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "posts_cover_image_idx" ON "posts" USING btree ("cover_image_id");
  ALTER TABLE "projects" DROP COLUMN "mockup_type";
  ALTER TABLE "projects" DROP COLUMN "case_study_figure_preset";
  ALTER TABLE "posts_blocks_figure" DROP COLUMN "preset";
  DROP TYPE "public"."enum_projects_mockup_type";
  DROP TYPE "public"."enum_projects_case_study_figure_preset";
  DROP TYPE "public"."enum_posts_blocks_figure_preset";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_projects_mockup_type" AS ENUM('mobile', 'web', 'mobile-alt', 'terminal');
  CREATE TYPE "public"."enum_projects_case_study_figure_preset" AS ENUM('sync-telemetry', 'latency-benchmark', 'frame-profiler', 'ota-diff-bundle');
  CREATE TYPE "public"."enum_posts_blocks_figure_preset" AS ENUM('sync-telemetry', 'latency-benchmark', 'frame-profiler', 'ota-diff-bundle');
  ALTER TABLE "posts" DROP CONSTRAINT "posts_cover_image_id_media_id_fk";
  
  DROP INDEX "posts_cover_image_idx";
  ALTER TABLE "projects" ALTER COLUMN "cover_image_id" DROP NOT NULL;
  ALTER TABLE "projects" ADD COLUMN "mockup_type" "enum_projects_mockup_type" DEFAULT 'mobile' NOT NULL;
  ALTER TABLE "projects" ADD COLUMN "case_study_figure_preset" "enum_projects_case_study_figure_preset";
  ALTER TABLE "posts_blocks_figure" ADD COLUMN "preset" "enum_posts_blocks_figure_preset";
  ALTER TABLE "posts" DROP COLUMN "cover_image_id";
  ALTER TABLE "site_settings" DROP COLUMN "hero_cta_label";
  ALTER TABLE "site_settings" DROP COLUMN "work_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "work_title";
  ALTER TABLE "site_settings" DROP COLUMN "writing_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "writing_title";
  ALTER TABLE "site_settings" DROP COLUMN "writing_search_placeholder";
  ALTER TABLE "site_settings" DROP COLUMN "capabilities_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "capabilities_title";
  ALTER TABLE "site_settings" DROP COLUMN "capabilities_intro";
  ALTER TABLE "site_settings" DROP COLUMN "contact_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "footer_note";`)
}
