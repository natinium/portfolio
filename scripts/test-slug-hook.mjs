/** Verifies sanitizeSlug fires on create: messy input -> clean stored slug. */
import { getPayload } from "payload";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });

let created;
try {
  created = await payload.create({
    collection: "posts",
    data: {
      slug: "articles/Sanity Check!",
      title: "Slug hook sanity test",
      excerpt: "Temporary doc to verify the slug sanitizer hook.",
      date: new Date().toISOString().slice(0, 10),
      category: Number(process.argv[2]),
      content: [{ blockType: "paragraph", text: "Sanity test paragraph." }],
    },
    overrideAccess: true,
  });
} catch (err) {
  console.log(
    "CREATE FAILED:",
    JSON.stringify(err?.cause?.errors ?? err?.data ?? err?.message, null, 1),
  );
  process.exit(1);
}
console.log("input slug: 'articles/Sanity Check!' -> stored:", JSON.stringify(created.slug));
await payload.delete({ collection: "posts", id: created.id, overrideAccess: true });
console.log("cleanup: deleted", created.id);
process.exit(0);
