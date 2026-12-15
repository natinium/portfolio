import type { MigrateDownArgs, MigrateUpArgs } from '@payloadcms/db-postgres'
import { sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_posts_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__posts_v_blocks_code_lang" AS ENUM('typescript', 'javascript', 'go', 'dart', 'sql', 'yaml', 'python');
  CREATE TYPE "public"."enum__posts_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum_projects_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__projects_v_version_case_study_code_snippet_lang" AS ENUM('typescript', 'javascript', 'go', 'dart', 'sql', 'yaml', 'python');
  CREATE TYPE "public"."enum__projects_v_version_status" AS ENUM('draft', 'published');
  CREATE TABLE "_posts_v_blocks_paragraph" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "text" varchar,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_heading" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "text" varchar,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_code" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "filename" varchar,
        "lang" "enum__posts_v_blocks_code_lang" DEFAULT 'typescript',
        "code" varchar,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_mermaid" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "code" varchar,
        "caption" varchar,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_figure" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "image_id" integer,
        "alt" varchar,
        "caption" varchar,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_callout" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "text" varchar,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_table_rows" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "_uuid" varchar
  );
  
  CREATE TABLE "_posts_v_blocks_table" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "_path" text NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "_uuid" varchar,
        "block_name" varchar
  );
  
  CREATE TABLE "_posts_v" (
        "id" serial PRIMARY KEY NOT NULL,
        "parent_id" integer,
        "version_slug" varchar,
        "version_category_id" integer,
        "version_read_time" varchar,
        "version_title" varchar,
        "version_excerpt" varchar,
        "version_date" timestamp(3) with time zone,
        "version_cover_image_id" integer,
        "version_updated_at" timestamp(3) with time zone,
        "version_created_at" timestamp(3) with time zone,
        "version__status" "enum__posts_v_version_status" DEFAULT 'draft',
        "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
        "latest" boolean
  );
  
  CREATE TABLE "_posts_v_texts" (
        "id" serial PRIMARY KEY NOT NULL,
        "order" integer NOT NULL,
        "parent_id" integer NOT NULL,
        "path" varchar NOT NULL,
        "text" varchar
  );
  
  CREATE TABLE "_projects_v_version_metrics" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "label" varchar,
        "value" varchar,
        "_uuid" varchar
  );
  
  CREATE TABLE "_projects_v_version_case_study_highlights" (
        "_order" integer NOT NULL,
        "_parent_id" integer NOT NULL,
        "id" serial PRIMARY KEY NOT NULL,
        "text" varchar,
        "_uuid" varchar
  );
  
  CREATE TABLE "_projects_v" (
        "id" serial PRIMARY KEY NOT NULL,
        "parent_id" integer,
        "version_slug" varchar,
        "version_number" varchar DEFAULT '01',
        "version_title" varchar,
        "version_subtitle" varchar,
        "version_category_id" integer,
        "version_year" varchar,
        "version_role" varchar,
        "version_timeline" varchar,
        "version_platform" varchar,
        "version_cover_image_id" integer,
        "version_repo_url" varchar,
        "version_live_url" varchar,
        "version_summary" varchar,
        "version_case_study_problem" varchar,
        "version_case_study_architecture" varchar,
        "version_case_study_mermaid" varchar,
        "version_case_study_code_snippet_filename" varchar,
        "version_case_study_code_snippet_lang" "enum__projects_v_version_case_study_code_snippet_lang" DEFAULT 'typescript',
        "version_case_study_code_snippet_code" varchar,
        "version_case_study_figure_image_id" integer,
        "version_case_study_figure_alt" varchar,
        "version_case_study_figure_caption" varchar,
        "version_case_study_outcome" varchar,
        "version_updated_at" timestamp(3) with time zone,
        "version_created_at" timestamp(3) with time zone,
        "version__status" "enum__projects_v_version_status" DEFAULT 'draft',
        "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
        "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
        "latest" boolean
  );
  
  CREATE TABLE "_projects_v_texts" (
        "id" serial PRIMARY KEY NOT NULL,
        "order" integer NOT NULL,
        "parent_id" integer NOT NULL,
        "path" varchar NOT NULL,
        "text" varchar
  );
  
  CREATE TABLE "payload_mcp_api_keys" (
        "id" serial PRIMARY KEY NOT NULL,
        "user_id" integer NOT NULL,
        "label" varchar,
        "description" varchar,
        "posts_find" boolean DEFAULT false,
        "projects_find" boolean DEFAULT false,
        "categories_find" boolean DEFAULT false,
        "media_find" boolean DEFAULT false,
        "messages_find" boolean DEFAULT false,
        "site_settings_find" boolean DEFAULT false,
        "site_settings_update" boolean DEFAULT false,
        "payload_mcp_tool_portfolio_overview" boolean DEFAULT true,
        "payload_mcp_tool_upload_media" boolean DEFAULT true,
        "payload_mcp_tool_upsert_category" boolean DEFAULT true,
        "payload_mcp_tool_upsert_article" boolean DEFAULT true,
        "payload_mcp_tool_upsert_project" boolean DEFAULT true,
        "payload_mcp_tool_set_publish_status" boolean DEFAULT true,
        "payload_mcp_tool_list_messages" boolean DEFAULT true,
        "payload_mcp_tool_mark_message_read" boolean DEFAULT true,
        "payload_mcp_prompt_draft_technical_article" boolean DEFAULT true,
        "payload_mcp_prompt_draft_project_case_study" boolean DEFAULT true,
        "updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
        "created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
        "enable_a_p_i_key" boolean,
        "api_key" varchar,
        "api_key_index" varchar
  );
  
  ALTER TABLE "projects_metrics" ALTER COLUMN "label" DROP NOT NULL;
  ALTER TABLE "projects_metrics" ALTER COLUMN "value" DROP NOT NULL;
  ALTER TABLE "projects_case_study_highlights" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "subtitle" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "category_id" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "year" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "cover_image_id" DROP NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "summary" DROP NOT NULL;
  ALTER TABLE "posts_blocks_paragraph" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "posts_blocks_heading" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "posts_blocks_code" ALTER COLUMN "code" DROP NOT NULL;
  ALTER TABLE "posts_blocks_mermaid" ALTER COLUMN "code" DROP NOT NULL;
  ALTER TABLE "posts_blocks_callout" ALTER COLUMN "text" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "slug" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "category_id" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "title" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "excerpt" DROP NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "date" DROP NOT NULL;
  ALTER TABLE "projects" ADD COLUMN "_status" "enum_projects_status" DEFAULT 'draft';
  ALTER TABLE "posts" ADD COLUMN "_status" "enum_posts_status" DEFAULT 'draft';
  /* Backfill: every row that existed before drafts were enabled is live
     content on the public site — mark it published so the draft rollout
     doesn't hide anything. Safe to run unconditionally here because this
     statement executes in the same migration that just added the column. */
  UPDATE "posts" SET "_status" = 'published';
  UPDATE "projects" SET "_status" = 'published';
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "payload_mcp_api_keys_id" integer;
  ALTER TABLE "payload_preferences_rels" ADD COLUMN "payload_mcp_api_keys_id" integer;
  ALTER TABLE "_posts_v_blocks_paragraph" ADD CONSTRAINT "_posts_v_blocks_paragraph_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_heading" ADD CONSTRAINT "_posts_v_blocks_heading_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_code" ADD CONSTRAINT "_posts_v_blocks_code_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_mermaid" ADD CONSTRAINT "_posts_v_blocks_mermaid_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_figure" ADD CONSTRAINT "_posts_v_blocks_figure_image_id_media_id_fk" FOREIGN KEY ("image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_figure" ADD CONSTRAINT "_posts_v_blocks_figure_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_callout" ADD CONSTRAINT "_posts_v_blocks_callout_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_table_rows" ADD CONSTRAINT "_posts_v_blocks_table_rows_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v_blocks_table"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v_blocks_table" ADD CONSTRAINT "_posts_v_blocks_table_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_parent_id_posts_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."posts"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_category_id_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v" ADD CONSTRAINT "_posts_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_posts_v_texts" ADD CONSTRAINT "_posts_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_posts_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_metrics" ADD CONSTRAINT "_projects_v_version_metrics_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v_version_case_study_highlights" ADD CONSTRAINT "_projects_v_version_case_study_highlights_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_parent_id_projects_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."projects"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_category_id_categories_id_fk" FOREIGN KEY ("version_category_id") REFERENCES "public"."categories"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_cover_image_id_media_id_fk" FOREIGN KEY ("version_cover_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v" ADD CONSTRAINT "_projects_v_version_case_study_figure_image_id_media_id_fk" FOREIGN KEY ("version_case_study_figure_image_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_projects_v_texts" ADD CONSTRAINT "_projects_v_texts_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_projects_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_mcp_api_keys" ADD CONSTRAINT "payload_mcp_api_keys_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "_posts_v_blocks_paragraph_order_idx" ON "_posts_v_blocks_paragraph" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_paragraph_parent_id_idx" ON "_posts_v_blocks_paragraph" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_paragraph_path_idx" ON "_posts_v_blocks_paragraph" USING btree ("_path");
  CREATE INDEX "_posts_v_blocks_heading_order_idx" ON "_posts_v_blocks_heading" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_heading_parent_id_idx" ON "_posts_v_blocks_heading" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_heading_path_idx" ON "_posts_v_blocks_heading" USING btree ("_path");
  CREATE INDEX "_posts_v_blocks_code_order_idx" ON "_posts_v_blocks_code" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_code_parent_id_idx" ON "_posts_v_blocks_code" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_code_path_idx" ON "_posts_v_blocks_code" USING btree ("_path");
  CREATE INDEX "_posts_v_blocks_mermaid_order_idx" ON "_posts_v_blocks_mermaid" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_mermaid_parent_id_idx" ON "_posts_v_blocks_mermaid" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_mermaid_path_idx" ON "_posts_v_blocks_mermaid" USING btree ("_path");
  CREATE INDEX "_posts_v_blocks_figure_order_idx" ON "_posts_v_blocks_figure" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_figure_parent_id_idx" ON "_posts_v_blocks_figure" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_figure_path_idx" ON "_posts_v_blocks_figure" USING btree ("_path");
  CREATE INDEX "_posts_v_blocks_figure_image_idx" ON "_posts_v_blocks_figure" USING btree ("image_id");
  CREATE INDEX "_posts_v_blocks_callout_order_idx" ON "_posts_v_blocks_callout" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_callout_parent_id_idx" ON "_posts_v_blocks_callout" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_callout_path_idx" ON "_posts_v_blocks_callout" USING btree ("_path");
  CREATE INDEX "_posts_v_blocks_table_rows_order_idx" ON "_posts_v_blocks_table_rows" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_table_rows_parent_id_idx" ON "_posts_v_blocks_table_rows" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_table_order_idx" ON "_posts_v_blocks_table" USING btree ("_order");
  CREATE INDEX "_posts_v_blocks_table_parent_id_idx" ON "_posts_v_blocks_table" USING btree ("_parent_id");
  CREATE INDEX "_posts_v_blocks_table_path_idx" ON "_posts_v_blocks_table" USING btree ("_path");
  CREATE INDEX "_posts_v_parent_idx" ON "_posts_v" USING btree ("parent_id");
  CREATE INDEX "_posts_v_version_version_slug_idx" ON "_posts_v" USING btree ("version_slug");
  CREATE INDEX "_posts_v_version_version_category_idx" ON "_posts_v" USING btree ("version_category_id");
  CREATE INDEX "_posts_v_version_version_cover_image_idx" ON "_posts_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_posts_v_version_version_updated_at_idx" ON "_posts_v" USING btree ("version_updated_at");
  CREATE INDEX "_posts_v_version_version_created_at_idx" ON "_posts_v" USING btree ("version_created_at");
  CREATE INDEX "_posts_v_version_version__status_idx" ON "_posts_v" USING btree ("version__status");
  CREATE INDEX "_posts_v_created_at_idx" ON "_posts_v" USING btree ("created_at");
  CREATE INDEX "_posts_v_updated_at_idx" ON "_posts_v" USING btree ("updated_at");
  CREATE INDEX "_posts_v_latest_idx" ON "_posts_v" USING btree ("latest");
  CREATE INDEX "_posts_v_texts_order_parent" ON "_posts_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "_projects_v_version_metrics_order_idx" ON "_projects_v_version_metrics" USING btree ("_order");
  CREATE INDEX "_projects_v_version_metrics_parent_id_idx" ON "_projects_v_version_metrics" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_version_case_study_highlights_order_idx" ON "_projects_v_version_case_study_highlights" USING btree ("_order");
  CREATE INDEX "_projects_v_version_case_study_highlights_parent_id_idx" ON "_projects_v_version_case_study_highlights" USING btree ("_parent_id");
  CREATE INDEX "_projects_v_parent_idx" ON "_projects_v" USING btree ("parent_id");
  CREATE INDEX "_projects_v_version_version_slug_idx" ON "_projects_v" USING btree ("version_slug");
  CREATE INDEX "_projects_v_version_version_category_idx" ON "_projects_v" USING btree ("version_category_id");
  CREATE INDEX "_projects_v_version_version_cover_image_idx" ON "_projects_v" USING btree ("version_cover_image_id");
  CREATE INDEX "_projects_v_version_case_study_figure_version_case_study_idx" ON "_projects_v" USING btree ("version_case_study_figure_image_id");
  CREATE INDEX "_projects_v_version_version_updated_at_idx" ON "_projects_v" USING btree ("version_updated_at");
  CREATE INDEX "_projects_v_version_version_created_at_idx" ON "_projects_v" USING btree ("version_created_at");
  CREATE INDEX "_projects_v_version_version__status_idx" ON "_projects_v" USING btree ("version__status");
  CREATE INDEX "_projects_v_created_at_idx" ON "_projects_v" USING btree ("created_at");
  CREATE INDEX "_projects_v_updated_at_idx" ON "_projects_v" USING btree ("updated_at");
  CREATE INDEX "_projects_v_latest_idx" ON "_projects_v" USING btree ("latest");
  CREATE INDEX "_projects_v_texts_order_parent" ON "_projects_v_texts" USING btree ("order","parent_id");
  CREATE INDEX "payload_mcp_api_keys_user_idx" ON "payload_mcp_api_keys" USING btree ("user_id");
  CREATE INDEX "payload_mcp_api_keys_updated_at_idx" ON "payload_mcp_api_keys" USING btree ("updated_at");
  CREATE INDEX "payload_mcp_api_keys_created_at_idx" ON "payload_mcp_api_keys" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "public"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_preferences_rels" ADD CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk" FOREIGN KEY ("payload_mcp_api_keys_id") REFERENCES "public"."payload_mcp_api_keys"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "projects__status_idx" ON "projects" USING btree ("_status");
  CREATE INDEX "posts__status_idx" ON "posts" USING btree ("_status");
  CREATE INDEX "payload_locked_documents_rels_payload_mcp_api_keys_id_idx" ON "payload_locked_documents_rels" USING btree ("payload_mcp_api_keys_id");
  CREATE INDEX "payload_preferences_rels_payload_mcp_api_keys_id_idx" ON "payload_preferences_rels" USING btree ("payload_mcp_api_keys_id");
  ALTER TABLE "media" DROP COLUMN "_objectkey";`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "_posts_v_blocks_paragraph" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_heading" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_code" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_mermaid" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_figure" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_callout" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_table_rows" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_blocks_table" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_posts_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_metrics" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_version_case_study_highlights" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_projects_v_texts" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "payload_mcp_api_keys" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "_posts_v_blocks_paragraph" CASCADE;
  DROP TABLE "_posts_v_blocks_heading" CASCADE;
  DROP TABLE "_posts_v_blocks_code" CASCADE;
  DROP TABLE "_posts_v_blocks_mermaid" CASCADE;
  DROP TABLE "_posts_v_blocks_figure" CASCADE;
  DROP TABLE "_posts_v_blocks_callout" CASCADE;
  DROP TABLE "_posts_v_blocks_table_rows" CASCADE;
  DROP TABLE "_posts_v_blocks_table" CASCADE;
  DROP TABLE "_posts_v" CASCADE;
  DROP TABLE "_posts_v_texts" CASCADE;
  DROP TABLE "_projects_v_version_metrics" CASCADE;
  DROP TABLE "_projects_v_version_case_study_highlights" CASCADE;
  DROP TABLE "_projects_v" CASCADE;
  DROP TABLE "_projects_v_texts" CASCADE;
  DROP TABLE "payload_mcp_api_keys" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_payload_mcp_api_keys_fk";
  
  ALTER TABLE "payload_preferences_rels" DROP CONSTRAINT "payload_preferences_rels_payload_mcp_api_keys_fk";
  
  DROP INDEX "posts__status_idx";
  DROP INDEX "projects__status_idx";
  DROP INDEX "payload_locked_documents_rels_payload_mcp_api_keys_id_idx";
  DROP INDEX "payload_preferences_rels_payload_mcp_api_keys_id_idx";
  ALTER TABLE "posts_blocks_paragraph" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "posts_blocks_heading" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "posts_blocks_code" ALTER COLUMN "code" SET NOT NULL;
  ALTER TABLE "posts_blocks_mermaid" ALTER COLUMN "code" SET NOT NULL;
  ALTER TABLE "posts_blocks_callout" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "category_id" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "excerpt" SET NOT NULL;
  ALTER TABLE "posts" ALTER COLUMN "date" SET NOT NULL;
  ALTER TABLE "projects_metrics" ALTER COLUMN "label" SET NOT NULL;
  ALTER TABLE "projects_metrics" ALTER COLUMN "value" SET NOT NULL;
  ALTER TABLE "projects_case_study_highlights" ALTER COLUMN "text" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "slug" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "title" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "subtitle" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "category_id" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "year" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "cover_image_id" SET NOT NULL;
  ALTER TABLE "projects" ALTER COLUMN "summary" SET NOT NULL;
  ALTER TABLE "media" ADD COLUMN "_objectkey" varchar;
  ALTER TABLE "posts" DROP COLUMN "_status";
  ALTER TABLE "projects" DROP COLUMN "_status";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "payload_mcp_api_keys_id";
  ALTER TABLE "payload_preferences_rels" DROP COLUMN "payload_mcp_api_keys_id";
  DROP TYPE "public"."enum_posts_status";
  DROP TYPE "public"."enum__posts_v_blocks_code_lang";
  DROP TYPE "public"."enum__posts_v_version_status";
  DROP TYPE "public"."enum_projects_status";
  DROP TYPE "public"."enum__projects_v_version_case_study_code_snippet_lang";
  DROP TYPE "public"."enum__projects_v_version_status";`)
}
