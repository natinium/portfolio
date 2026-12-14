import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres';
import { sql } from '@payloadcms/db-postgres';

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TABLE "site_settings_principles" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"title" varchar NOT NULL,
  	"detail" varchar NOT NULL
  );
  
  CREATE TABLE "site_settings_experience" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"role" varchar NOT NULL,
  	"company" varchar NOT NULL,
  	"period" varchar NOT NULL,
  	"summary" varchar NOT NULL
  );
  
  ALTER TABLE "site_settings" ALTER COLUMN "writing_eyebrow" SET DEFAULT 'Engineering Journal';
  ALTER TABLE "site_settings" ALTER COLUMN "writing_title" SET DEFAULT 'Technical Writeups';
  ALTER TABLE "site_settings" ALTER COLUMN "writing_search_placeholder" SET DEFAULT 'Search writeups...';
  ALTER TABLE "site_settings" ALTER COLUMN "work_eyebrow" SET DEFAULT 'Selected Work';
  ALTER TABLE "site_settings" ALTER COLUMN "work_title" SET DEFAULT 'Projects & Showcases';
  ALTER TABLE "site_settings" ALTER COLUMN "contact_eyebrow" SET DEFAULT 'Get in Touch';
  ALTER TABLE "projects" ADD COLUMN "category_id" integer NOT NULL;
  ALTER TABLE "posts" ADD COLUMN "category_id" integer NOT NULL;
  ALTER TABLE "site_settings_stack" ADD COLUMN "description" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "avatar_id" integer;
  ALTER TABLE "site_settings" ADD COLUMN "cv_url" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "stack_eyebrow" varchar DEFAULT 'Toolkit & Craft';
  ALTER TABLE "site_settings" ADD COLUMN "stack_title" varchar DEFAULT 'Engineering Stack';
  ALTER TABLE "site_settings" ADD COLUMN "stack_intro" varchar DEFAULT 'Technologies and architectural defaults I rely on to take mobile and web products from zero to production.';
  ALTER TABLE "site_settings" ADD COLUMN "contact_intro" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "education_degree" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "education_school" varchar;
  ALTER TABLE "site_settings" ADD COLUMN "education_period" varchar;
  ALTER TABLE "site_settings_principles" ADD CONSTRAINT "site_settings_principles_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "site_settings_experience" ADD CONSTRAINT "site_settings_experience_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."site_settings"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "site_settings_principles_order_idx" ON "site_settings_principles" USING btree ("_order");
  CREATE INDEX "site_settings_principles_parent_id_idx" ON "site_settings_principles" USING btree ("_parent_id");
  CREATE INDEX "site_settings_experience_order_idx" ON "site_settings_experience" USING btree ("_order");
  CREATE INDEX "site_settings_experience_parent_id_idx" ON "site_settings_experience" USING btree ("_parent_id");
  ALTER TABLE "projects" ADD CONSTRAINT "projects_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "posts" ADD CONSTRAINT "posts_category_id_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_avatar_id_media_id_fk" FOREIGN KEY ("avatar_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "projects_category_idx" ON "projects" USING btree ("category_id");
  CREATE INDEX "posts_category_idx" ON "posts" USING btree ("category_id");
  CREATE INDEX "site_settings_avatar_idx" ON "site_settings" USING btree ("avatar_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "site_settings_principles" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "site_settings_experience" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "site_settings_principles" CASCADE;
  DROP TABLE "site_settings_experience" CASCADE;
  ALTER TABLE "projects" DROP CONSTRAINT "projects_category_id_categories_id_fk";
  
  ALTER TABLE "posts" DROP CONSTRAINT "posts_category_id_categories_id_fk";
  
  ALTER TABLE "site_settings" DROP CONSTRAINT "site_settings_avatar_id_media_id_fk";
  
  DROP INDEX "projects_category_idx";
  DROP INDEX "posts_category_idx";
  DROP INDEX "site_settings_avatar_idx";
  ALTER TABLE "site_settings" ALTER COLUMN "writing_eyebrow" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "writing_title" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "writing_search_placeholder" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "work_eyebrow" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "work_title" DROP DEFAULT;
  ALTER TABLE "site_settings" ALTER COLUMN "contact_eyebrow" DROP DEFAULT;
  ALTER TABLE "projects" DROP COLUMN "category_id";
  ALTER TABLE "posts" DROP COLUMN "category_id";
  ALTER TABLE "site_settings_stack" DROP COLUMN "description";
  ALTER TABLE "site_settings" DROP COLUMN "avatar_id";
  ALTER TABLE "site_settings" DROP COLUMN "cv_url";
  ALTER TABLE "site_settings" DROP COLUMN "stack_eyebrow";
  ALTER TABLE "site_settings" DROP COLUMN "stack_title";
  ALTER TABLE "site_settings" DROP COLUMN "stack_intro";
  ALTER TABLE "site_settings" DROP COLUMN "contact_intro";
  ALTER TABLE "site_settings" DROP COLUMN "education_degree";
  ALTER TABLE "site_settings" DROP COLUMN "education_school";
  ALTER TABLE "site_settings" DROP COLUMN "education_period";`)
}
