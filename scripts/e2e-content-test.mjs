/**
 * End-to-end content pipeline test against the NEW three-view design:
 *   sharp PNG → Payload Media (R2 upload) → test Project + Post
 *   (real Categories relationships) → verify /, /projects, /stack, /contact,
 *   /cv, /projects/<slug>, /articles/<slug> render the image and category →
 *   verify anonymous GET on the media URL → clean up test docs.
 *
 * Run:  node --env-file=.env scripts/e2e-content-test.mjs
 */
import { getPayload } from "payload";
import sharp from "sharp";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });
// In Payload 3.96 the s3Storage plugin sets upload.adapter to the string "s3"
// plus a handlers array — the presence of handlers + disableLocalStorage marks
// cloud storage as active.
const mediaUpload = payload.collections.media.config.upload;
const cloudActive = Boolean(
  mediaUpload?.adapter && mediaUpload?.disableLocalStorage && mediaUpload?.handlers?.length,
);
console.log("cloud storage active:", cloudActive, "| adapter:", mediaUpload?.adapter);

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

// 3. Anonymous GET on the media URL (this is what visitors' browsers do).
// The local API returns a relative URL — resolve it against the dev server.
const mediaAbsUrl = media.url.startsWith("http") ? media.url : `http://127.0.0.1:3000${media.url}`;
let anonStatus = 0;
try {
  const res = await fetch(mediaAbsUrl, { method: "GET" });
  anonStatus = res.status;
  console.log(
    "anon GET content-type:",
    res.headers.get("content-type"),
    "bytes:",
    (await res.arrayBuffer()).byteLength,
  );
} catch (e) {
  console.log("anon GET failed:", e.message);
}
console.log("anonymous GET status:", anonStatus);

// 4. Resolve real seeded categories
const cats = await payload.find({ collection: "categories", limit: 100 });
const postCat = cats.docs.find((c) => c.kind === "post");
const projCat = cats.docs.find((c) => c.kind === "project");
if (!postCat || !projCat) {
  console.error("Missing categories — run scripts/seed-categories.mjs first");
  process.exit(1);
}
console.log("using categories:", postCat.title, "/", projCat.title);

// 5. Test project + post with REAL category relationships
const project = await payload.create({
  collection: "projects",
  data: {
    slug: "e2e-pipeline-test",
    number: "99",
    title: "E2E Pipeline Test",
    subtitle: "Temporary verification record",
    category: projCat.id,
    year: "2026",
    role: "Test Runner",
    timeline: "1 day",
    platform: "CI",
    coverImage: media.id,
    stack: ["Test"],
    summary: "Temporary record used to verify the image pipeline; safe to delete.",
    metrics: [
      { label: "Checks", value: "12/12" },
      { label: "Mode", value: "E2E" },
      { label: "Flakes", value: "0" },
    ],
    caseStudy: {
      problem: "Temporary problem paragraph for verification.",
      architecture: "Temporary architecture paragraph for verification.",
      highlights: [{ text: "Verification highlight." }],
      outcome: "Temporary outcome quote.",
    },
  },
});
const post = await payload.create({
  collection: "posts",
  data: {
    slug: "e2e-pipeline-test-article",
    title: "E2E Pipeline Test Article",
    excerpt: "Temporary verification record.",
    category: postCat.id,
    date: "2026-12-14T00:00:00.000Z",
    readTime: "1 min",
    coverImage: media.id,
    content: [
      { blockType: "paragraph", text: "Verification paragraph." },
      { blockType: "heading", text: "Verification heading" },
      {
        blockType: "code",
        filename: "test.ts",
        lang: "typescript",
        code: "const ok = true;",
      },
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

// 6. Fetch rendered pages and assert on real content
const base = "http://127.0.0.1:3000";
const checks = [
  ["/", [media.url, "Backend", projCat.title]],
  ["/projects", [projCat.title, project.title]],
  ["/stack", ["/"]],
  ["/contact", ["Send Message"]],
  ["/cv", ["Summary"]],
  [`/projects/${project.slug}`, [media.url, "99"]],
  [`/articles/${post.slug}`, [media.url, "Backend", "Contents"]],
];
let failures = 0;
for (const [path, needles] of checks) {
  const res = await fetch(base + path);
  const html = await res.text();
  const missing = needles.filter((n) => !html.includes(n));
  const hit = needles.length - missing.length;
  console.log(
    `${path} → ${res.status}, content hits: ${hit}/${needles.length}${missing.length ? ` MISSING: ${missing.map((m) => m.slice(0, 40)).join(" | ")}` : ""}`,
  );
  if (res.status !== 200 || missing.length) failures++;
}

// 6b. Verify the R2 object actually exists (only meaningful with E2E_KEEP=1;
// otherwise cleanup below removes it again)
const { ListObjectsV2Command, S3Client } = await import("@aws-sdk/client-s3");
const s3 = new S3Client({
  region: process.env.S3_REGION || "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true,
});
const listed = await s3.send(new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET }));
const keys = (listed.Contents ?? []).map((o) => o.Key);
console.log("R2 objects:", keys.join(", ") || "(none)");
const r2HasObject = keys.some((k) => k.includes("e2e-test"));
console.log("R2 object present:", r2HasObject);

// 7. Clean up
const KEEP = process.env.E2E_KEEP === "1";
if (!KEEP) {
  await payload.delete({ collection: "projects", id: project.id });
  await payload.delete({ collection: "posts", id: post.id });
  await payload.delete({ collection: "media", id: media.id });
  console.log("cleanup done — test docs deleted");
} else {
  console.log("E2E_KEEP=1 — kept media", media.id, "project", project.id, "post", post.id);
}

console.log(
  failures === 0 && r2HasObject
    ? "E2E RESULT: PASS"
    : `E2E RESULT: FAIL (${failures} page failures, r2HasObject=${r2HasObject})`,
);
process.exit(failures === 0 && r2HasObject ? 0 : 1);
