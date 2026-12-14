// Admin API e2e test: login → upload media → fetch file → verify R2 object → delete
import fs from "node:fs";

const BASE = "http://localhost:3000";

const login = await fetch(`${BASE}/api/users/login`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email: "nmesele5@gmail.com", password: process.env.LOCAL_ADMIN_PASSWORD }),
});
const loginData = await login.json();
if (!loginData.token) throw new Error(`login failed: ${JSON.stringify(loginData).slice(0, 200)}`);
console.log("✓ login ok");

const pngBytes = fs.readFileSync("/tmp/real-test.png");
const form = new FormData();
form.append("_payload", JSON.stringify({ alt: "Smoke test upload" }));
form.append("file", new Blob([pngBytes], { type: "image/png" }), "smoke-test.png");

const upload = await fetch(`${BASE}/api/media`, {
  method: "POST",
  headers: { Authorization: `JWT ${loginData.token}` },
  body: form,
});
const uploadData = await upload.json();
if (!uploadData.doc) throw new Error(`upload failed: ${JSON.stringify(uploadData).slice(0, 300)}`);
const doc = uploadData.doc;
console.log("✓ upload ok — id:", doc.id, "url:", doc.url);

const file = await fetch(`${BASE}${doc.url}`);
console.log("✓ file fetch:", file.status, await file.text());

// Verify the object really landed in R2
const { S3Client, ListObjectsV2Command } = await import("@aws-sdk/client-s3");
const s3 = new S3Client({
  region: "auto",
  endpoint: process.env.S3_ENDPOINT,
  credentials: {
    accessKeyId: process.env.S3_ACCESS_KEY_ID,
    secretAccessKey: process.env.S3_SECRET_ACCESS_KEY,
  },
  forcePathStyle: true,
});
const listed = await s3.send(
  new ListObjectsV2Command({ Bucket: process.env.S3_BUCKET, Prefix: "smoke-test.png" }),
);
const found = (listed.Contents ?? []).find((o) => o.Key === "smoke-test.png");
console.log(
  found ? `✓ R2 object present: ${found.Key} (${found.Size} bytes)` : "✗ R2 object NOT found",
);

// Cleanup: delete doc + R2 object
const del = await fetch(`${BASE}/api/media/${doc.id}`, {
  method: "DELETE",
  headers: { Authorization: `JWT ${loginData.token}` },
});
console.log("✓ cleanup doc:", del.status);
if (found) {
  const { DeleteObjectCommand } = await import("@aws-sdk/client-s3");
  await s3.send(new DeleteObjectCommand({ Bucket: process.env.S3_BUCKET, Key: "smoke-test.png" }));
  console.log("✓ R2 object deleted");
}
