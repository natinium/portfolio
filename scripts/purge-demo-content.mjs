/**
 * Purges ALL demo/testing content from the portfolio database so the site
 * starts from a clean slate that the owner fills via the admin UI:
 *   - projects (demo case studies)
 *   - posts    (demo writeups, incl. their blocks)
 *   - messages (demo contact form submissions)
 *   - media    (demo uploads — none expected, kept for completeness)
 *
 * Users (admin account) and site_settings (identity) are NOT touched.
 *
 * Run:  node --env-file=.env scripts/purge-demo-content.mjs
 */
import pg from "pg";

const uri = process.env.DATABASE_URI;
if (!uri) {
  console.error("DATABASE_URI missing — run with --env-file=.env");
  process.exit(1);
}

const client = new pg.Client({ connectionString: uri });

await client.connect();

const targets = [
  "posts_blocks_table_rows",
  "posts_blocks_table",
  "posts_blocks_figure",
  "posts_blocks_callout",
  "posts_blocks_code",
  "posts_blocks_heading",
  "posts_blocks_mermaid",
  "posts_blocks_paragraph",
  "posts_texts",
  "projects_case_study_highlights",
  "projects_metrics",
  "projects_texts",
  "projects",
  "posts",
  "messages",
  "media",
];

for (const table of targets) {
  const res = await client.query(`DELETE FROM "${table}"`);
  console.log(`${table}: deleted ${res.rowCount} row(s)`);
}
const counts = await client.query(
  `SELECT (SELECT count(*) FROM projects) AS projects,
          (SELECT count(*) FROM posts) AS posts,
          (SELECT count(*) FROM messages) AS messages,
          (SELECT count(*) FROM media) AS media,
          (SELECT count(*) FROM users) AS users,
          (SELECT count(*) FROM site_settings) AS site_settings`,
);
console.log("remaining:", counts.rows[0]);

await client.end();
