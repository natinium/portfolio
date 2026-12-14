/**
 * End-to-end content pipeline test:
 *   sharp PNG → Payload Media (R2 upload) → test Project + Post →
 *   verify / , /projects/<slug> , /articles/<slug> HTML renders the image →
 *   verify anonymous GET on the media URL → clean up test docs.
 *
 * Run:  node --env-file=.env scripts/e2e-content-test.mjs
 */
import fs from "node:fs";
import { getPayload } from "payload";
import sharp from "sharp";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });
const adapter = payload.collections.media.config.upload.adapter;
console.log("upload adapter:", adapter?.name ?? "local-disk");
console.log(
  "upload cfg:",
  JSON.stringify({
    disableLocalStorage: payload.collections.media.config.upload?.disableLocalStorage,
    hasAdapter: Boolean(payload.collections.media.config.upload?.adapter),
    adapterType: typeof payload.collections.media.config.upload?.adapter,
  }),
);

// 1. Build a distinctive test image
const svg = Buffer.from(
  `<svg width="1200" height="900" xmlns="http://www.w3.org/2000/svg">
     <rect width="1200" height="900" fill="#2563EB"/>
     <text x="600" y="460" font-family="monospace" font-size="72" fill="#fff" text-anchor="middle">E2E TEST 1234</text>
   </svg>`,
);
const png = await sharp(svg).png().toBuffer();

// 2. Upload through Payload Local API → should land in R2
const media = await payload.create({
  collection: "media",
  data: { alt: "E2E pipeline test image" },
  file: { data: png, mimetype: "image/png", name: "e2e-test.png", size: png.length },
});
console.log("media created:", media.id, "url:", media.url);

// 3. Anonymous GET on the media URL (this is what visitors' browsers do)
let anonStatus = 0;
try {
  const res = await fetch(media.url, { method: "GET" });
  anonStatus = res.status;
} catch (e) {
  console.log("anon GET failed:", e.message);
}
console.log("anonymous GET status:", anonStatus);

// 4. Test project + post
const project = await payload.create({
  collection: "projects",
  data: {
    slug: "e2e-pipeline-test",
    number: "99",
    title: "E2E Pipeline Test",
    subtitle: "Temporary verification record",
    category: "E2E",
    year: "2026",
    coverImage: media.id,
    stack: ["Test"],
    summary: "Temporary record used to verify the image pipeline; safe to delete.",
  },
});
const post = await payload.create({
  collection: "posts",
  data: {
    slug: "e2e-pipeline-test-article",
    title: "E2E Pipeline Test Article",
    excerpt: "Temporary verification record.",
    tag: "E2E",
    date: "2026-12-14T00:00:00.000Z",
    readTime: "1 min",
    coverImage: media.id,
    content: [
      { blockType: "paragraph", text: "Verification paragraph." },
      {
        blockType: "figure",
        image: media.id,
        alt: "figure test",
        caption: "Figure caption test",
      },
    ],
  },
});
console.log("project:", project.id, "post:", post.id);

// 5. Fetch rendered pages
const base = "http://127.0.0.1:3000";
for (const path of ["/", `/projects/${project.slug}`, `/articles/${post.slug}`]) {
  const res = await fetch(base + path);
  const html = await res.text();
  const hits = html.split(media.url).length - 1;
  console.log(`${path} → ${res.status}, media-url occurrences: ${hits}`);
}

// 6. Clean up
const KEEP = process.env.E2E_KEEP === "1";
if (!KEEP) {
  await payload.delete({ collection: "projects", id: project.id });
  await payload.delete({ collection: "posts", id: post.id });
  await payload.delete({ collection: "media", id: media.id });
  console.log("cleanup done — test docs deleted (R2 object may remain; check bucket)");
} else {
  console.log("E2E_KEEP=1 — kept media", media.id, "project", project.id, "post", post.id);
}
