import path from "node:path";
import type { CollectionConfig } from "payload";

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
  // is enabled instead (see payload.config.ts). Anchored to the project root
  // (npm scripts and the payload CLI always run from there) because esbuild
  // bundling rewrites the per-file __dirname and would otherwise resolve this
  // path one level too high.
  upload: {
    staticDir: path.resolve(process.cwd(), "media"),
  },
};
