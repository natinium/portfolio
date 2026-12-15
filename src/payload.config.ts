import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import { s3Storage } from "@payloadcms/storage-s3";
import { buildConfig } from "payload";
import sharp from "sharp";
import { Categories } from "./collections/Categories";
import { Media } from "./collections/Media";
import { Messages } from "./collections/Messages";
import { Posts } from "./collections/Posts";
import { Projects } from "./collections/Projects";
import { Users } from "./collections/Users";
import { SiteSettings } from "./globals/SiteSettings";
import { mcpServerPlugin } from "./plugins/mcp";

const filename = fileURLToPath(import.meta.url);
const dirname = path.dirname(filename);

/**
 * Cloudflare R2 (S3-compatible) storage is enabled automatically once the
 * S3_* environment variables are present. Until then Payload falls back to
 * local disk storage (./media) so the project runs with zero credentials.
 */
const hasR2 = Boolean(
  process.env.S3_BUCKET &&
    process.env.S3_ACCESS_KEY_ID &&
    process.env.S3_SECRET_ACCESS_KEY &&
    process.env.S3_ENDPOINT,
);

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      title: "Portfolio Admin",
    },
  },
  /**
   * Order defines both the admin sidebar nav and the dashboard cards:
   * entities are grouped by `admin.group` in first-appearance order, so the
   * day-to-day content collections come first (Ghost/WordPress-style
   * ergonomics) and utility collections (Media, Users) sit at the bottom.
   */
  collections: [Posts, Projects, Categories, Messages, Media, Users],
  globals: [SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || "",
  typescript: {
    outputFile: path.resolve(dirname, "payload-types.ts"),
  },
  db: postgresAdapter({
    migrationDir: path.resolve(dirname, "./migrations"),
    pool: {
      connectionString: process.env.DATABASE_URI || "",
    },
  }),
  sharp,
  plugins: [
    mcpServerPlugin,
    ...(hasR2
      ? [
          s3Storage({
            collections: { media: true },
            bucket: process.env.S3_BUCKET as string,
            config: {
              credentials: {
                accessKeyId: process.env.S3_ACCESS_KEY_ID as string,
                secretAccessKey: process.env.S3_SECRET_ACCESS_KEY as string,
              },
              region: process.env.S3_REGION || "auto",
              endpoint: process.env.S3_ENDPOINT as string,
              forcePathStyle: true,
            },
          }),
        ]
      : []),
  ],
});
