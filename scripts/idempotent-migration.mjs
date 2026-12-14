/**
 * Rewrites a Payload postgres migration file so every statement is
 * idempotent. Needed because production Neon already has `users` and
 * `media` tables (created by a previous dev-mode schema push), while a
 * generated init migration contains bare CREATE TABLE / CREATE TYPE /
 * ADD CONSTRAINT statements that would collide.
 *
 * Usage: node scripts/idempotent-migration.mjs src/migrations/<file>.ts
 */
import fs from "node:fs";

const file = process.argv[2];
if (!file) {
  console.error("usage: node scripts/idempotent-migration.mjs <migration.ts>");
  process.exit(1);
}

let src = fs.readFileSync(file, "utf8");

// CREATE TYPE "public"."x" AS ENUM(...) → guarded DO block
src = src.replaceAll(
  /CREATE TYPE "public"\."([a-z0-9_]+)" AS ENUM\(([^;]+)\);/g,
  (_m, name, values) => {
    return `DO $$ BEGIN
   IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_namespace n ON t.typnamespace = n.oid WHERE t.typname = '${name}' AND n.nspname = 'public') THEN
     CREATE TYPE "public"."${name}" AS ENUM(${values});
   END IF;
 END $$;`;
  },
);

// CREATE TABLE "x" → CREATE TABLE IF NOT EXISTS "x"
src = src.replaceAll(/CREATE TABLE "/g, 'CREATE TABLE IF NOT EXISTS "');

// CREATE [UNIQUE] INDEX "x" ON → ... IF NOT EXISTS
src = src.replaceAll(/CREATE (UNIQUE )?INDEX "/g, 'CREATE $1INDEX IF NOT EXISTS "');

// ALTER TABLE "t" ADD CONSTRAINT "c" ... → guarded DO block
src = src.replaceAll(
  /ALTER TABLE "([a-z0-9_]+)" ADD CONSTRAINT "([a-z0-9_]+)"([^;]*);/g,
  (_m, table, constraint, rest) => {
    return `DO $$ BEGIN
   IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = '${constraint}') THEN
     ALTER TABLE "${table}" ADD CONSTRAINT "${constraint}"${rest};
   END IF;
 END $$;`;
  },
);

// Type-only imports must be marked `import type` so Node's native TS
// stripping elides them under --disable-transpile
src = src.replaceAll(
  /import \{ (MigrateUpArgs, MigrateDownArgs), sql \} from '@payloadcms\/db-postgres'/g,
  "import type { $1 } from '@payloadcms/db-postgres'\nimport { sql } from '@payloadcms/db-postgres'",
);

fs.writeFileSync(file, src);
console.log("idempotent rewrite applied:", file);
