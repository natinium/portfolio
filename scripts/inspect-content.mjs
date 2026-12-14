/**
 * Lists every post / project slug + message count so a human can confirm the
 * database only holds QA-labelled seed rows before running
 * scripts/purge-demo-content.mjs.
 *
 * Run:  node --env-file=.env scripts/inspect-content.mjs
 */
import { getPayload } from "payload";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });

const posts = await payload.find({ collection: "posts", limit: 100, depth: 0 });
const projects = await payload.find({ collection: "projects", limit: 100, depth: 0 });
const messages = await payload.count({ collection: "messages" });
const media = await payload.find({ collection: "media", limit: 100, depth: 0 });
const categories = await payload.find({ collection: "categories", limit: 100, depth: 0 });

console.log("POSTS:", posts.docs.map((d) => `${d.slug} (${d.title})`).join(" | ") || "(none)");
console.log(
  "PROJECTS:",
  projects.docs.map((d) => `${d.slug} (${d.title})`).join(" | ") || "(none)",
);
console.log("MESSAGES:", messages.totalDocs);
console.log("MEDIA:", media.docs.map((d) => d.filename).join(" | ") || "(none)");
console.log(
  "CATEGORIES:",
  categories.docs.map((d) => `${d.slug} [${d.kind}]`).join(" | ") || "(none)",
);
process.exit(0);
