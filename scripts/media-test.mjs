// Local-API media upload test — surfaces the real underlying error
import fs from "node:fs";
import { getPayload } from "payload";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });

console.log("storage enabled:", Boolean(payload.collections.media.config.upload.adapter));
console.log("upload adapter name:", payload.collections.media.config.upload.adapter?.name);

const admin = await payload.login({
  collection: "users",
  data: { email: "nmesele5@gmail.com", password: process.env.LOCAL_ADMIN_PASSWORD },
});

try {
  const doc = await payload.create({
    collection: "media",
    data: { alt: "Local api smoke test" },
    file: {
      data: fs.readFileSync("/tmp/real-test.png"),
      mimetype: "image/png",
      name: "local-smoke.png",
      size: fs.statSync("/tmp/real-test.png").size,
    },
    overrideAccess: true,
    user: admin.user,
  });
  console.log("✓ created media:", doc.id, doc.filename, doc.url);
} catch (err) {
  console.log("✗ create failed:");
  console.log(err.message);
  if (err.cause) console.log("cause:", err.cause?.message ?? err.cause);
  console.log(err.stack?.split("\n").slice(0, 6).join("\n"));
}

process.exit(0);
