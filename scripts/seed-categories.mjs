/**
 * Seeds the real, admin-managed category taxonomy used by the site filters.
 * Idempotent: re-running updates labels/icons instead of duplicating.
 * Owners can freely rename/add/remove categories from the admin afterwards.
 *
 * Run:  node --env-file=.env scripts/seed-categories.mjs
 */
import pg from "pg";

const uri = process.env.DATABASE_URI;
if (!uri) {
  console.error("DATABASE_URI missing — run with --env-file=.env");
  process.exit(1);
}

const client = new pg.Client({ connectionString: uri });

const CATEGORIES = [
  // Article categories (Writing filters / right sidebar)
  {
    title: "Mobile Architecture",
    slug: "mobile-architecture",
    kind: "post",
    icon: "device-mobile",
  },
  { title: "Backend & Systems", slug: "backend-systems", kind: "post", icon: "database" },
  { title: "Mobile UI", slug: "mobile-ui", kind: "post", icon: "lightning" },
  { title: "DevTools & Infra", slug: "devtools-infra", kind: "post", icon: "terminal-window" },
  // Project categories (Projects tabs)
  { title: "Mobile Apps", slug: "mobile-apps", kind: "project", icon: "device-mobile" },
  { title: "Full Stack Web", slug: "full-stack-web", kind: "project", icon: "globe" },
  { title: "DevTools", slug: "devtools", kind: "project", icon: "terminal-window" },
];

await client.connect();

for (const cat of CATEGORIES) {
  await client.query(
    `INSERT INTO categories (id, title, slug, kind, icon, updated_at, created_at)
     VALUES (DEFAULT, $1, $2, $3::enum_categories_kind, $4::enum_categories_icon, NOW(), NOW())
     ON CONFLICT (slug) DO UPDATE
       SET title = EXCLUDED.title,
           kind = EXCLUDED.kind,
           icon = EXCLUDED.icon,
           updated_at = NOW()`,
    [cat.title, cat.slug, cat.kind, cat.icon],
  );
  console.log("seeded:", cat.kind, "→", cat.title);
}

const total = await client.query("SELECT count(*)::int AS n FROM categories");
console.log(`categories total: ${total.rows[0].n}`);

await client.end();
