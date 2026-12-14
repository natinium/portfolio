/**
 * Mint a short-lived Payload admin JWT so the admin nav can be verified in a
 * real browser. Prints only a document.cookie assignment snippet to stdout —
 * never the secret or the raw token alone.
 */

import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { SignJWT } from "jose";
import { Client } from "pg";

const env = Object.fromEntries(
  readFileSync(new URL("../.env", import.meta.url), "utf8")
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const k = l.slice(0, l.indexOf("=")).trim();
      let v = l.slice(l.indexOf("=") + 1).trim();
      // .env values may be wrapped in quotes (dotenv strips them)
      if (
        v.length > 1 &&
        ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'")))
      ) {
        v = v.slice(1, -1);
      }
      return [k, v];
    }),
);

const client = new Client({ connectionString: env.DATABASE_URI });
await client.connect();
const { rows } = await client.query("select id, email from users order by created_at limit 1");
if (!rows.length) {
  await client.end();
  console.error("NO_USER");
  process.exit(1);
}
// Session-bound auth: the JWT must carry the sid of an existing session row.
const { rows: sessions } = await client.query(
  "select id from users_sessions where _parent_id = $1 order by created_at desc limit 1",
  [rows[0].id],
);
await client.end();
if (!sessions.length) {
  console.error("NO_SESSION");
  process.exit(1);
}

// Payload signs JWTs with sha256(config.secret) hex truncated to 32 chars
// (see payload/dist/index.js Payload.secret getter), not the raw secret.
const key = new TextEncoder().encode(
  createHash("sha256").update(env.PAYLOAD_SECRET).digest("hex").slice(0, 32),
);
const token = await new SignJWT({
  id: rows[0].id,
  email: rows[0].email,
  collection: "users",
  sid: sessions[0].id,
})
  .setProtectedHeader({ alg: "HS256", authVersion: 1 })
  .setIssuedAt()
  .setExpirationTime("30m")
  .sign(key);

process.stdout.write(
  `document.cookie = "payload-token=${token}; path=/"; "cookie set for ${rows[0].email}"`,
);
