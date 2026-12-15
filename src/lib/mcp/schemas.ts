import { z } from "zod";

/**
 * Exact enum mirrors of the Payload collections and globals. These MUST stay
 * in sync with:
 *   - src/collections/Posts.ts         (code block `lang` options)
 *   - src/collections/Categories.ts    (`kind` + `icon` options)
 *   - src/globals/SiteSettings.ts      (socials `icon` options)
 */

export const CODE_LANGS = [
  "typescript",
  "javascript",
  "go",
  "dart",
  "sql",
  "yaml",
  "python",
] as const;
export type CodeLang = (typeof CODE_LANGS)[number];

export const CATEGORY_KINDS = ["post", "project"] as const;
export type CategoryKind = (typeof CATEGORY_KINDS)[number];

export const CATEGORY_ICONS = [
  "article",
  "stack",
  "device-mobile",
  "database",
  "lightning",
  "terminal-window",
  "globe",
  "cpu",
  "code",
  "rocket-launch",
  "shield-check",
  "puzzle-piece",
  "brush",
  "chart-line-up",
] as const;
export type CategoryIcon = (typeof CATEGORY_ICONS)[number];

export const SOCIAL_ICONS = [
  "github-logo",
  "x-logo",
  "linkedin-logo",
  "envelope",
  "globe",
] as const;
export type SocialIcon = (typeof SOCIAL_ICONS)[number];

/**
 * Discriminated union mirroring the exact 7 blocks of `Posts.content`.
 * Every variant carries `blockType` (the Payload discriminator) and matches
 * the field names/types of src/collections/Posts.ts verbatim.
 */
export const postBlockSchema = z.discriminatedUnion("blockType", [
  z.object({
    blockType: z.literal("paragraph"),
    text: z.string().min(1, "Paragraph text is required"),
  }),
  z.object({
    blockType: z.literal("heading"),
    text: z.string().min(1, "Heading text is required"),
  }),
  z.object({
    blockType: z.literal("code"),
    filename: z.string().optional(),
    lang: z.enum(CODE_LANGS).default("typescript"),
    code: z.string().min(1, "Code content is required"),
  }),
  z.object({
    blockType: z.literal("mermaid"),
    code: z.string().min(1, "Mermaid source is required"),
    caption: z.string().optional(),
  }),
  z.object({
    blockType: z.literal("figure"),
    image: z.number().int().positive(),
    alt: z.string().optional(),
    caption: z.string().optional(),
  }),
  z.object({
    blockType: z.literal("callout"),
    text: z.string().min(1, "Callout text is required"),
  }),
  z.object({
    blockType: z.literal("table"),
    headers: z.array(z.string()).min(1, "At least one table header is required"),
    rows: z
      .array(
        z.object({
          cells: z.array(z.string()).min(1, "Each row needs at least one cell"),
        }),
      )
      .optional(),
  }),
]);

export type PostContentBlock = z.infer<typeof postBlockSchema>;

export const kebabCaseSlug = z
  .string()
  .min(1, "slug is required")
  .max(120)
  .regex(
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/,
    "slug must be kebab-case (lowercase letters, numbers and single dashes)",
  );

export const isoDateString = z
  .string()
  .regex(
    /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z)?$/,
    "date must be an ISO date (YYYY-MM-DD) or ISO timestamp (YYYY-MM-DDTHH:mm:ssZ)",
  );

export const metricsSchema = z
  .array(
    z.object({
      label: z.string().min(1),
      value: z.string().min(1),
    }),
  )
  .optional();
