// Rebuilds portfolio/.env after a sandbox recycle.
// Sources: /home/z/my-project/.agent-credentials + /tmp/neon-uri.json (Neon API response).

import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";

const credText = readFileSync("/home/z/my-project/.agent-credentials", "utf8");
const cred = Object.fromEntries(
  credText
    .split("\n")
    .filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => {
      const i = l.indexOf("=");
      return [l.slice(0, i).trim(), l.slice(i + 1).trim()];
    }),
);

const neonResp = JSON.parse(readFileSync("/tmp/neon-uri.json", "utf8"));
const directUri = neonResp.uri;

// Insert "-pooler" after the endpoint id: ep-xxx-pooler.region.aws.neon.tech
const pooledUri = directUri.replace(
  /(ep-[a-z0-9-]+?)\.([a-z0-9-]+\.aws\.neon\.tech)/,
  "$1-pooler.$2",
);

const secretPath = "/home/z/my-project/.payload-secret";
let payloadSecret;
if (existsSync(secretPath)) {
  payloadSecret = readFileSync(secretPath, "utf8").trim();
  console.log("PAYLOAD_SECRET: reused existing local secret");
} else {
  payloadSecret = randomBytes(32).toString("hex");
  writeFileSync(secretPath, payloadSecret);
  console.log("PAYLOAD_SECRET: generated new local secret (archived outside repo)");
}

const env = [
  `DATABASE_URI="${pooledUri}"`,
  `PAYLOAD_SECRET="${payloadSecret}"`,
  `S3_BUCKET=${cred.S3_BUCKET}`,
  `S3_ACCESS_KEY_ID=${cred.S3_ACCESS_KEY_ID}`,
  `S3_SECRET_ACCESS_KEY=${cred.S3_SECRET_ACCESS_KEY}`,
  `S3_ENDPOINT=${cred.S3_ENDPOINT}`,
  `S3_REGION=auto`,
  "",
].join("\n");

writeFileSync("/home/z/my-project/portfolio/.env", env);

console.log("pooled host:", pooledUri.split("@")[1]);
console.log("direct host:", directUri.split("@")[1]);
console.log("S3_BUCKET:", cred.S3_BUCKET);
console.log("S3_ENDPOINT:", cred.S3_ENDPOINT);
console.log(".env written with 7 vars");
