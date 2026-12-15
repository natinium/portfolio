import type { MCPPluginConfig } from "@payloadcms/plugin-mcp";
import type { PayloadRequest } from "payload";
import { z } from "zod";
import type { Project } from "@/payload-types";
import {
  estimateReadTime,
  MarkdownParseError,
  markdownToPostBlocks,
} from "../lib/mcp/markdownToPostBlocks.ts";
import {
  CATEGORY_ICONS,
  CATEGORY_KINDS,
  CODE_LANGS,
  isoDateString,
  kebabCaseSlug,
  postBlockSchema,
} from "../lib/mcp/schemas.ts";
import { validateSafeImageUrl } from "../lib/mcp/ssrfGuard.ts";

/**
 * Custom MCP tools for the portfolio. Every Payload operation runs through
 * the Local API with `{ req, overrideAccess: false }` so the real collection
 * access control (published-only for anonymous, full for the key's user)
 * always applies. No direct SQL, no direct R2 calls, no overrideLock.
 *
 * Every tool parses its raw MCP args with a zod schema first — that gives
 * agents clear validation errors AND fully typed handlers.
 */

type ToolResult = { content: { type: "text"; text: string }[] };

const ok = (payload: unknown): ToolResult => ({
  content: [{ type: "text", text: JSON.stringify(payload, null, 2) }],
});

const fail = (message: string): ToolResult => ({
  content: [{ type: "text", text: `Error: ${message}` }],
});

const asFail = (error: unknown): ToolResult =>
  fail(error instanceof Error ? error.message : String(error));

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

type MCPToolDef = NonNullable<NonNullable<MCPPluginConfig["mcp"]>["tools"]>[number];
type MCPPromptDef = NonNullable<NonNullable<MCPPluginConfig["mcp"]>["prompts"]>[number];

const toNumber = (value: unknown): number | null => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && /^\d+$/.test(value.trim())) {
    return Number.parseInt(value.trim(), 10);
  }
  return null;
};

/**
 * Resolves a category reference (numeric ID, exact slug, or exact title)
 * within a `kind`, failing with the available options so the calling agent
 * can self-correct.
 */
async function resolveCategory(
  req: PayloadRequest,
  ref: string,
  kind: "post" | "project",
): Promise<number> {
  const numeric = toNumber(ref);
  if (numeric !== null) {
    const doc = await req.payload.findByID({
      collection: "categories",
      id: numeric,
      depth: 0,
      overrideAccess: false,
      req,
    });
    if (doc.kind !== kind) {
      throw new Error(
        `Category #${numeric} ("${doc.title}") has kind "${doc.kind}", expected "${kind}".`,
      );
    }
    return doc.id;
  }

  const categories = (
    await req.payload.find({
      collection: "categories",
      depth: 0,
      limit: 200,
      overrideAccess: false,
      req,
      where: { kind: { equals: kind } },
    })
  ).docs;

  const bySlug = categories.find((c) => c.slug === ref);
  if (bySlug) return bySlug.id;
  const byTitle = categories.find((c) => c.title.toLowerCase() === ref.toLowerCase());
  if (byTitle) return byTitle.id;

  throw new Error(
    `No ${kind} category matches "${ref}". Available ${kind} categories: ${
      categories.map((c) => `"${c.title}" (slug: ${c.slug}, id: ${c.id})`).join(", ") || "none yet"
    }. Create one first with upsert_category.`,
  );
}

async function verifyMedia(req: PayloadRequest, id: number): Promise<void> {
  await req.payload.findByID({
    collection: "media",
    id,
    depth: 0,
    overrideAccess: false,
    req,
  });
}

const normalizeProjectNumber = (n: number): string => String(n).padStart(2, "0");

/* ------------------------------------------------------------------ */
/* Tool arg schemas (also serve as the MCP inputSchema)                */
/* ------------------------------------------------------------------ */

const portfolioOverviewArgs = z.object({
  limit: z
    .number()
    .int()
    .min(1)
    .max(50)
    .optional()
    .describe("Max items per collection summary (default 20)."),
  includeDrafts: z.boolean().optional().describe("Include draft posts/projects (default true)."),
});

const uploadMediaArgs = z.object({
  filename: z
    .string()
    .min(1)
    .describe(
      "Target filename, e.g. architecture-diagram.png (extension is forced to match mimeType).",
    ),
  alt: z
    .string()
    .min(3, "alt must be at least 3 characters")
    .describe("Accessibility text (required by the Media collection)."),
  mimeType: z
    .enum(["image/png", "image/jpeg", "image/webp", "image/gif"])
    .describe("Image MIME type. SVG and HTML are rejected."),
  base64Data: z
    .string()
    .optional()
    .describe("Base64 image content (a data: URI prefix is stripped automatically)."),
  sourceUrl: z
    .string()
    .optional()
    .describe("Public https:// URL of the image to fetch (SSRF-guarded, 4 MB limit)."),
});

const upsertCategoryArgs = z.object({
  slug: kebabCaseSlug.describe("Stable kebab-case id, e.g. mobile-architecture"),
  title: z.string().min(1).describe("Display label, e.g. Mobile Architecture."),
  kind: z.enum(CATEGORY_KINDS).describe("post = articles, project = projects."),
  icon: z
    .enum(CATEGORY_ICONS)
    .optional()
    .describe("Phosphor icon name shown next to the category."),
  description: z.string().optional().describe("Admin-only helper text."),
});

const upsertArticleArgs = z.object({
  slug: kebabCaseSlug.describe("URL segment, e.g. offline-first-sync"),
  title: z.string().min(1).describe("Article title."),
  excerpt: z.string().min(1).describe("Standfirst shown on cards and the article header."),
  category: z.string().min(1).describe("Post category by slug, exact title, or numeric id."),
  date: isoDateString.optional().describe("ISO date; defaults to today."),
  readTime: z
    .string()
    .optional()
    .describe("Free text, e.g. '8 min'. Auto-estimated from content when omitted."),
  coverImageId: z
    .union([z.number(), z.string()])
    .optional()
    .describe("Media id for the card/hero image (upload with upload_media first)."),
  contentMarkdown: z
    .string()
    .optional()
    .describe("Markdown body converted deterministically into content blocks."),
  blocks: z
    .array(postBlockSchema)
    .optional()
    .describe("Explicit content blocks (ignored if contentMarkdown is provided)."),
  publish: z.boolean().optional().describe("Publish immediately (default false = draft)."),
});

const upsertProjectArgs = z.object({
  slug: kebabCaseSlug.describe("URL segment, e.g. pulse-ledger"),
  title: z.string().min(1).describe("Project title."),
  subtitle: z.string().min(1).describe("Short tagline shown under the title."),
  category: z.string().min(1).describe("Project category by slug, exact title, or numeric id."),
  year: z.string().min(1).describe("Year label, e.g. 2026."),
  number: z
    .string()
    .optional()
    .describe("Display number eyebrow, e.g. '05'. Auto-incremented for new projects when omitted."),
  role: z.string().optional().describe("Your role, e.g. 'Lead Engineer'."),
  timeline: z.string().optional().describe("Duration, e.g. '5 Months'."),
  platform: z.string().optional().describe("Platforms, e.g. 'iOS, Android & Web'."),
  coverImageId: z
    .union([z.number(), z.string()])
    .optional()
    .describe("Media id (REQUIRED for new projects)."),
  repoUrl: z.string().optional().describe("Repository URL."),
  liveUrl: z.string().optional().describe("Live deployment URL."),
  stack: z.array(z.string()).optional().describe("Technology tags."),
  summary: z.string().min(1).describe("One-paragraph summary for the home row."),
  metrics: z
    .array(z.object({ label: z.string().min(1), value: z.string().min(1) }))
    .optional()
    .describe("Optional metric rows: [{ label, value }]."),
  caseStudy: z
    .object({
      problem: z.string().optional().describe("01 — The problem section."),
      architecture: z.string().optional().describe("02 — Architecture narrative."),
      mermaid: z
        .string()
        .optional()
        .describe("Mermaid diagram source (sequenceDiagram/flowchart)."),
      codeSnippet: z
        .object({
          filename: z.string().optional(),
          lang: z.enum(CODE_LANGS).default("typescript"),
          code: z.string().min(1),
        })
        .optional()
        .describe("Code artifact shown in the case study."),
      figure: z
        .object({
          imageId: z.union([z.number(), z.string()]),
          alt: z.string().optional(),
          caption: z.string().optional(),
        })
        .optional()
        .describe("Figure image (media id) shown below the code artifact."),
      highlights: z.array(z.string().min(1)).optional().describe("Bullet highlights."),
      outcome: z.string().optional().describe("Production-impact closing quote."),
    })
    .optional(),
  publish: z.boolean().optional().describe("Publish immediately (default false = draft)."),
});

const setPublishStatusArgs = z.object({
  collection: z.enum(["posts", "projects"]).describe("Which collection."),
  slug: z.string().min(1).describe("The document slug."),
  status: z.enum(["draft", "published"]).describe("Target status."),
});

const listMessagesArgs = z.object({
  unreadOnly: z.boolean().optional().describe("Only unread messages (default false)."),
  limit: z.number().int().min(1).max(100).optional().describe("Max messages (default 20)."),
});

const markMessageReadArgs = z.object({
  id: z.coerce.number().int().positive().describe("Message id."),
  read: z.boolean().describe("true = mark read, false = mark unread."),
});

/* ------------------------------------------------------------------ */
/* Tool definitions                                                    */
/* ------------------------------------------------------------------ */

export const portfolioTools: MCPToolDef[] = [
  /* ---------------------------- overview ---------------------------- */
  {
    name: "portfolio_overview",
    description:
      "Snapshot of the whole portfolio: posts, projects, categories, unread inbox count, recent media and site settings summary. Call this first to orient before creating or editing content.",
    parameters: portfolioOverviewArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = portfolioOverviewArgs.parse(rawArgs);
        const limit = args.limit ?? 20;
        const includeDrafts = args.includeDrafts !== false;
        const statusFilter = includeDrafts
          ? undefined
          : { _status: { equals: "published" as const } };

        const [posts, projects, categories, unread, media, settings] = await Promise.all([
          req.payload.find({
            collection: "posts",
            depth: 0,
            limit,
            overrideAccess: false,
            req,
            sort: "-date",
            ...(statusFilter ? { where: statusFilter } : {}),
            select: {
              slug: true,
              title: true,
              category: true,
              date: true,
              readTime: true,
              _status: true,
            },
          }),
          req.payload.find({
            collection: "projects",
            depth: 0,
            limit,
            overrideAccess: false,
            req,
            sort: "number",
            ...(statusFilter ? { where: statusFilter } : {}),
            select: {
              slug: true,
              title: true,
              number: true,
              category: true,
              year: true,
              _status: true,
            },
          }),
          req.payload.find({
            collection: "categories",
            depth: 0,
            limit: 100,
            overrideAccess: false,
            req,
            sort: "title",
          }),
          req.payload.count({
            collection: "messages",
            overrideAccess: false,
            req,
            where: { read: { equals: false } },
          }),
          req.payload.find({
            collection: "media",
            depth: 0,
            limit: 10,
            overrideAccess: false,
            req,
            sort: "-createdAt",
            select: { filename: true, url: true, alt: true, createdAt: true },
          }),
          req.payload.findGlobal({
            slug: "site-settings",
            depth: 0,
            overrideAccess: false,
            req,
            select: {
              name: true,
              initials: true,
              role: true,
              email: true,
              location: true,
              availability: true,
              bio: true,
              cvUrl: true,
            },
          }),
        ]);

        return ok({
          posts: posts.docs.map((p) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            category: typeof p.category === "object" && p.category ? p.category.title : p.category,
            date: p.date,
            readTime: p.readTime ?? null,
            status: p._status ?? "published",
          })),
          projects: projects.docs.map((p) => ({
            id: p.id,
            slug: p.slug,
            title: p.title,
            number: p.number ?? null,
            category: typeof p.category === "object" && p.category ? p.category.title : p.category,
            year: p.year,
            status: p._status ?? "published",
          })),
          categories: categories.docs.map((c) => ({
            id: c.id,
            slug: c.slug,
            title: c.title,
            kind: c.kind,
            icon: c.icon,
          })),
          unreadMessageCount: unread.totalDocs,
          recentMedia: media.docs,
          siteSettings: settings,
        });
      } catch (error) {
        return asFail(error);
      }
    },
  },

  /* -------------------------- upload_media -------------------------- */
  {
    name: "upload_media",
    description:
      "Upload an image to the Media collection (Cloudflare R2 in production). Provide base64Data or sourceUrl — never both. SVG is rejected. Max 4 MB.",
    parameters: uploadMediaArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = uploadMediaArgs.parse(rawArgs);

        let buffer: Buffer;
        if (args.sourceUrl) {
          const url = validateSafeImageUrl(args.sourceUrl);
          const response = await fetch(url, {
            signal: AbortSignal.timeout(15_000),
            redirect: "follow",
          });
          if (!response.ok) {
            return fail(`sourceUrl fetch failed with HTTP ${response.status}.`);
          }
          const contentType = response.headers.get("content-type")?.split(";")[0]?.trim();
          const allowed = ["image/png", "image/jpeg", "image/webp", "image/gif"];
          if (!contentType || !allowed.includes(contentType)) {
            return fail(
              `sourceUrl returned Content-Type "${contentType ?? "unknown"}" — only ${allowed.join(", ")} are allowed.`,
            );
          }
          if (contentType !== args.mimeType) {
            return fail(
              `sourceUrl Content-Type "${contentType}" does not match the declared mimeType "${args.mimeType}".`,
            );
          }
          buffer = Buffer.from(await response.arrayBuffer());
        } else if (args.base64Data) {
          const stripped = args.base64Data.replace(/^data:[^;]+;base64,/, "");
          buffer = Buffer.from(stripped, "base64");
          if (buffer.byteLength === 0) {
            return fail("base64Data decoded to an empty buffer.");
          }
        } else {
          return fail("Provide base64Data or sourceUrl.");
        }

        if (buffer.byteLength > 4 * 1024 * 1024) {
          return fail(
            `Image is ${(buffer.byteLength / 1024 / 1024).toFixed(2)} MB — the limit is 4 MB.`,
          );
        }

        // Sanitized basename + extension forced to match the declared mimeType.
        const extensions: Record<(typeof args)["mimeType"], string> = {
          "image/png": "png",
          "image/jpeg": "jpg",
          "image/webp": "webp",
          "image/gif": "gif",
        };
        const ext = extensions[args.mimeType];
        const baseName =
          args.filename
            .replace(/\\/g, "/")
            .split("/")
            .pop()
            ?.replace(/\.[a-z0-9]+$/i, "")
            .replace(/[^a-zA-Z0-9-_]/g, "-")
            .replace(/-{2,}/g, "-")
            .replace(/^-+|-+$/g, "") || "upload";
        const safeFilename = `${baseName}.${ext}`;

        const doc = await req.payload.create({
          collection: "media",
          data: { alt: args.alt },
          file: {
            data: buffer,
            mimetype: args.mimeType,
            name: safeFilename,
            size: buffer.byteLength,
          },
          overrideAccess: false,
          req,
        });

        return ok({
          id: doc.id,
          url: doc.url,
          filename: doc.filename,
          alt: doc.alt,
          width: doc.width ?? null,
          height: doc.height ?? null,
          sizeBytes: buffer.byteLength,
        });
      } catch (error) {
        return asFail(error);
      }
    },
  },

  /* ------------------------ upsert_category ------------------------- */
  {
    name: "upsert_category",
    description:
      "Create or update a category (taxonomy) by slug. kind separates article categories (post) from project categories (project).",
    parameters: upsertCategoryArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = upsertCategoryArgs.parse(rawArgs);
        const existing = await req.payload.find({
          collection: "categories",
          depth: 0,
          limit: 1,
          overrideAccess: false,
          req,
          where: { slug: { equals: args.slug } },
        });
        const data = {
          slug: args.slug,
          title: args.title,
          kind: args.kind,
          ...(args.icon ? { icon: args.icon } : {}),
          ...(args.description ? { description: args.description } : {}),
        };
        const doc =
          existing.docs.length > 0
            ? await req.payload.update({
                collection: "categories",
                id: existing.docs[0].id,
                data,
                overrideAccess: false,
                req,
              })
            : await req.payload.create({
                collection: "categories",
                data,
                overrideAccess: false,
                req,
              });
        return ok({
          action: existing.docs.length > 0 ? "updated" : "created",
          id: doc.id,
          slug: doc.slug,
          title: doc.title,
          kind: doc.kind,
          icon: doc.icon,
        });
      } catch (error) {
        return asFail(error);
      }
    },
  },

  /* ------------------------- upsert_article ------------------------- */
  {
    name: "upsert_article",
    description:
      "Create or update a technical article from Markdown or explicit blocks, found by slug. Content lands as a DRAFT unless publish=true. Markdown supports headings, paragraphs with `inline code`, fenced code (ts/js/go/dart/sql/yaml/python, optionally lang:filename), ```mermaid fences, ![alt|caption](media:<id>) figures, > callouts and GFM tables.",
    parameters: upsertArticleArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = upsertArticleArgs.parse(rawArgs);

        let blocks: ReturnType<typeof markdownToPostBlocks>;
        if (typeof args.contentMarkdown === "string" && args.contentMarkdown.trim()) {
          blocks = markdownToPostBlocks(args.contentMarkdown);
        } else if (args.blocks && args.blocks.length > 0) {
          blocks = args.blocks;
        } else {
          return fail("Provide contentMarkdown or a non-empty blocks array.");
        }

        const categoryId = await resolveCategory(req, args.category, "post");

        let coverImageId: number | undefined;
        if (args.coverImageId !== undefined) {
          const coverRef = toNumber(args.coverImageId);
          if (coverRef === null) {
            return fail("coverImageId must be a media id (number).");
          }
          await verifyMedia(req, coverRef);
          coverImageId = coverRef;
        }

        const existing = await req.payload.find({
          collection: "posts",
          depth: 0,
          limit: 1,
          overrideAccess: false,
          req,
          where: { slug: { equals: args.slug } },
        });
        const isNew = existing.docs.length === 0;

        const publish = args.publish === true;
        // Default the publish date to "now" only on CREATE; on UPDATE an
        // omitted date must preserve the existing one (an AI editing an old
        // article should not silently re-stamp its publish date).
        const fallbackDate = isNew
          ? new Date().toISOString()
          : new Date(existing.docs[0].date ?? new Date()).toISOString();
        const date = args.date ?? fallbackDate;
        const readTime = args.readTime ?? estimateReadTime(blocks);

        const data = {
          slug: args.slug,
          title: args.title,
          excerpt: args.excerpt,
          category: categoryId,
          date,
          readTime,
          ...(coverImageId !== undefined ? { coverImage: coverImageId } : {}),
          content: blocks,
          // _status drives draft/published in Payload 3.96 local writes.
          _status: publish ? ("published" as const) : ("draft" as const),
        };

        const doc = isNew
          ? await req.payload.create({
              collection: "posts",
              data,
              overrideAccess: false,
              req,
            })
          : await req.payload.update({
              collection: "posts",
              id: existing.docs[0].id,
              data,
              overrideAccess: false,
              req,
            });

        return ok({
          action: isNew ? "created" : "updated",
          id: doc.id,
          slug: doc.slug,
          status: doc._status ?? (publish ? "published" : "draft"),
          url: `/articles/${doc.slug}`,
          blockCount: blocks.length,
        });
      } catch (error) {
        if (error instanceof MarkdownParseError) return fail(error.message);
        return asFail(error);
      }
    },
  },

  /* ------------------------- upsert_project ------------------------- */
  {
    name: "upsert_project",
    description:
      "Create or update a portfolio project / case study, found by slug. coverImageId is required for new projects. Content lands as a DRAFT unless publish=true.",
    parameters: upsertProjectArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = upsertProjectArgs.parse(rawArgs);
        const categoryId = await resolveCategory(req, args.category, "project");

        const existing = await req.payload.find({
          collection: "projects",
          depth: 0,
          limit: 1,
          overrideAccess: false,
          req,
          where: { slug: { equals: args.slug } },
        });
        const isNew = existing.docs.length === 0;
        const publish = args.publish === true;

        let coverImageId: number | undefined;
        if (args.coverImageId !== undefined) {
          const coverRef = toNumber(args.coverImageId);
          if (coverRef === null) {
            return fail("coverImageId must be a media id (number).");
          }
          await verifyMedia(req, coverRef);
          coverImageId = coverRef;
        }
        if (coverImageId === undefined && isNew) {
          return fail(
            "coverImageId is required for new projects — upload one with upload_media first.",
          );
        }

        let figureImageId: number | undefined;
        if (args.caseStudy?.figure) {
          const figRef = toNumber(args.caseStudy.figure.imageId);
          if (figRef === null) {
            return fail("caseStudy.figure.imageId must be a media id (number).");
          }
          await verifyMedia(req, figRef);
          figureImageId = figRef;
        }

        const number =
          args.number?.trim() ||
          (isNew
            ? normalizeProjectNumber(
                (await req.payload.count({ collection: "projects" })).totalDocs + 1,
              )
            : undefined);

        const cs = args.caseStudy;
        const data = {
          slug: args.slug,
          ...(number ? { number } : {}),
          title: args.title,
          subtitle: args.subtitle,
          category: categoryId,
          year: args.year,
          ...(args.role ? { role: args.role } : {}),
          ...(args.timeline ? { timeline: args.timeline } : {}),
          ...(args.platform ? { platform: args.platform } : {}),
          ...(coverImageId !== undefined ? { coverImage: coverImageId } : {}),
          ...(args.repoUrl ? { repoUrl: args.repoUrl } : {}),
          ...(args.liveUrl ? { liveUrl: args.liveUrl } : {}),
          ...(args.stack ? { stack: args.stack } : {}),
          summary: args.summary,
          ...(args.metrics ? { metrics: args.metrics } : {}),
          // _status drives draft/published in Payload 3.96 local writes.
          _status: publish ? ("published" as const) : ("draft" as const),
          ...(cs
            ? {
                caseStudy: {
                  ...(cs.problem ? { problem: cs.problem } : {}),
                  ...(cs.architecture ? { architecture: cs.architecture } : {}),
                  ...(cs.mermaid ? { mermaid: cs.mermaid } : {}),
                  ...(cs.codeSnippet
                    ? {
                        codeSnippet: {
                          ...(cs.codeSnippet.filename ? { filename: cs.codeSnippet.filename } : {}),
                          lang: cs.codeSnippet.lang,
                          code: cs.codeSnippet.code,
                        },
                      }
                    : {}),
                  ...(cs.figure && figureImageId !== undefined
                    ? {
                        figure: {
                          image: figureImageId,
                          ...(cs.figure.alt ? { alt: cs.figure.alt } : {}),
                          ...(cs.figure.caption ? { caption: cs.figure.caption } : {}),
                        },
                      }
                    : {}),
                  ...(cs.highlights ? { highlights: cs.highlights.map((h) => ({ text: h })) } : {}),
                  ...(cs.outcome ? { outcome: cs.outcome } : {}),
                },
              }
            : {}),
        };

        // Branch on isNew so new projects always carry the required
        // coverImage in `data` (Payload's RequiredData for projects).
        let doc: Project;
        if (isNew) {
          // coverImageId is guaranteed defined here (validated above).
          const createData = { ...data, coverImage: coverImageId as number };
          doc = await req.payload.create({
            collection: "projects",
            data: createData,
            overrideAccess: false,
            req,
          });
        } else {
          doc = await req.payload.update({
            collection: "projects",
            id: existing.docs[0].id,
            data,
            overrideAccess: false,
            req,
          });
        }

        return ok({
          action: isNew ? "created" : "updated",
          id: doc.id,
          slug: doc.slug,
          status: doc._status ?? (publish ? "published" : "draft"),
          url: `/projects/${doc.slug}`,
        });
      } catch (error) {
        return asFail(error);
      }
    },
  },

  /* ----------------------- set_publish_status ----------------------- */
  {
    name: "set_publish_status",
    description:
      "Publish or unpublish an article or project by slug. Publishing makes it visible on the public site immediately (no cache to invalidate).",
    parameters: setPublishStatusArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = setPublishStatusArgs.parse(rawArgs);
        const result = await req.payload.find({
          collection: args.collection,
          depth: 0,
          limit: 1,
          overrideAccess: false,
          req,
          where: { slug: { equals: args.slug } },
        });
        if (result.docs.length === 0) {
          return fail(`No ${args.collection} document with slug "${args.slug}".`);
        }
        const doc = await req.payload.update({
          collection: args.collection,
          id: result.docs[0].id,
          // Payload 3.96: _status in data is what flips draft/published —
          // `draft: false` with empty data is a no-op save.
          data: { _status: args.status },
          overrideAccess: false,
          req,
        });
        return ok({
          id: doc.id,
          slug: doc.slug,
          status: doc._status ?? args.status,
          url: args.collection === "posts" ? `/articles/${doc.slug}` : `/projects/${doc.slug}`,
        });
      } catch (error) {
        return asFail(error);
      }
    },
  },

  /* -------------------------- list_messages ------------------------- */
  {
    name: "list_messages",
    description: "Read contact-form inbox submissions (name, email, message, read flag).",
    parameters: listMessagesArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = listMessagesArgs.parse(rawArgs);
        const result = await req.payload.find({
          collection: "messages",
          depth: 0,
          limit: args.limit ?? 20,
          overrideAccess: false,
          req,
          sort: "-createdAt",
          ...(args.unreadOnly ? { where: { read: { equals: false } } } : {}),
        });
        return ok({
          totalDocs: result.totalDocs,
          messages: result.docs.map((m) => ({
            id: m.id,
            name: m.name,
            email: m.email,
            message: m.message,
            read: m.read,
            createdAt: m.createdAt,
          })),
        });
      } catch (error) {
        return asFail(error);
      }
    },
  },

  /* ----------------------- mark_message_read ------------------------ */
  {
    name: "mark_message_read",
    description: "Mark an inbox message as read or unread.",
    parameters: markMessageReadArgs.shape,
    handler: async (rawArgs, req: PayloadRequest): Promise<ToolResult> => {
      try {
        const args = markMessageReadArgs.parse(rawArgs);
        const doc = await req.payload.update({
          collection: "messages",
          id: args.id,
          data: { read: args.read },
          overrideAccess: false,
          req,
        });
        return ok({ id: doc.id, read: doc.read });
      } catch (error) {
        return asFail(error);
      }
    },
  },
];

/* ------------------------------------------------------------------ */
/* Prompts                                                             */
/* ------------------------------------------------------------------ */

export const portfolioPrompts: MCPPromptDef[] = [
  {
    name: "draft-technical-article",
    title: "Draft a technical article",
    description:
      "Guided workflow to draft a new technical writeup for this portfolio, following the site's direct engineering style and block model.",
    argsSchema: {
      topic: z.string().describe("What the article should cover."),
      category: z.string().describe("Target post category (see portfolio_overview)."),
    },
    handler: async (args) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: [
              `Draft a technical article for this portfolio about: ${String(args.topic)}.`,
              `Target category: ${String(args.category)}.`,
              "",
              "Workflow:",
              "1. Call portfolio_overview first — learn existing posts, categories, tone and slugs.",
              "2. Write in the site's voice: direct, concrete, production-minded engineering prose.",
              "3. The Markdown body must include: short paragraphs with `inline code` where natural, at least one fenced code block (lang must be typescript/javascript/go/dart/sql/yaml/python, optionally lang:filename), and at least one ```mermaid diagram (flowchart or sequenceDiagram).",
              "4. If a visual is needed, upload it with upload_media (alt text required) and reference it as ![alt|caption](media:<id>).",
              "5. Call upsert_article with publish=false (draft) — never publish without asking.",
              "6. Report the draft URL and offer to publish via set_publish_status.",
            ].join("\n"),
          },
        },
      ],
    }),
  },
  {
    name: "draft-project-case-study",
    title: "Draft a project case study",
    description:
      "Guided workflow to draft a portfolio project with cover image, metrics and a structured case study.",
    argsSchema: {
      project: z.string().describe("What the project is and what to highlight."),
      category: z.string().describe("Target project category (see portfolio_overview)."),
    },
    handler: async (args) => ({
      messages: [
        {
          role: "user" as const,
          content: {
            type: "text" as const,
            text: [
              `Draft a portfolio project case study about: ${String(args.project)}.`,
              `Target category: ${String(args.category)}.`,
              "",
              "Workflow:",
              "1. Call portfolio_overview first — learn existing projects, numbering and categories.",
              "2. Upload a cover image with upload_media (a real product screenshot or artwork, alt text required).",
              "3. Structure the case study as: problem -> architecture (with mermaid source) -> codeSnippet (lang + code) -> metrics (concrete numbers) -> highlights -> outcome.",
              "4. Call upsert_project with publish=false (draft) — never publish without asking.",
              "5. Report the draft URL and offer to publish via set_publish_status.",
            ].join("\n"),
          },
        },
      ],
    }),
  },
];
