import path from "node:path";
import { fileURLToPath } from "node:url";
import type { CollectionConfig } from "payload";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

export const Media: CollectionConfig = {
  slug: "media",
  admin: {
    group: "System",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "alt",
      type: "text",
      required: true,
    },
  ],
  // Used for local-disk storage only; on Vercel the S3/R2 storage adapter
  // is enabled instead (see payload.config.ts).
  upload: {
    staticDir: path.resolve(dirname, "../../media"),
  },
};
