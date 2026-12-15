import { mcpPlugin } from "@payloadcms/plugin-mcp";
import { portfolioPrompts, portfolioTools } from "./mcp-tools";

/**
 * Production MCP server for the portfolio.
 *
 * - Reads/writes go through Payload's Local API with `overrideAccess: false`,
 *   so Neon + Cloudflare R2 behave identically in dev and prod and the real
 *   collection access rules always apply.
 * - Collections are exposed find-only: all mutations flow through the typed
 *   custom tools below (draft-first, no deletes, enum-validated).
 * - `site-settings` is exposed natively (find + update) — supported by
 *   @payloadcms/plugin-mcp 3.96.0's `globals` option.
 * - The `payload-mcp-api-keys` collection (added by the plugin) keeps auth
 *   off the users collection entirely; keys are per-user scoped and each
 *   capability can be revoked live from the admin UI.
 */
export const mcpServerPlugin = mcpPlugin({
  collections: {
    posts: {
      description:
        "Technical articles. Use the upsert_article tool to create or update posts from Markdown or blocks — never write posts via collection create/update.",
      enabled: { find: true, create: false, update: false, delete: false },
      overrideResponse: (response, doc) => {
        // List responses: strip heavy bodies so context windows stay clean.
        const result = doc as { docs?: Array<Record<string, unknown>> } | undefined;
        if (result?.docs && Array.isArray(result.docs) && result.docs.length > 1) {
          const slimmed = result.docs.map((d) => {
            const { content: _content, ...rest } = d;
            return rest;
          });
          const [head] = response.content;
          if (head?.text) {
            const header = head.text.split("\n```json")[0];
            return {
              content: [
                {
                  type: "text",
                  text: `${header}\n${slimmed
                    .map((d) => `\`\`\`json\n${JSON.stringify(d)}\n\`\`\``)
                    .join("\n")}`,
                },
              ],
            };
          }
        }
        return response;
      },
    },
    projects: {
      description:
        "Portfolio project case studies. Use the upsert_project tool to create or update projects.",
      enabled: { find: true, create: false, update: false, delete: false },
      overrideResponse: (response, doc) => {
        const result = doc as { docs?: Array<Record<string, unknown>> } | undefined;
        if (result?.docs && Array.isArray(result.docs) && result.docs.length > 1) {
          const slimmed = result.docs.map((d) => {
            const { caseStudy: _caseStudy, summary: _summary, ...rest } = d;
            return rest;
          });
          const [head] = response.content;
          if (head?.text) {
            const header = head.text.split("\n```json")[0];
            return {
              content: [
                {
                  type: "text",
                  text: `${header}\n${slimmed
                    .map((d) => `\`\`\`json\n${JSON.stringify(d)}\n\`\`\``)
                    .join("\n")}`,
                },
              ],
            };
          }
        }
        return response;
      },
    },
    categories: {
      description:
        "Article/project taxonomy. Managed via the upsert_category tool so kind/icon enums and slugs stay validated.",
      enabled: { find: true, create: false, update: false, delete: false },
    },
    media: {
      description:
        "Uploaded images (Cloudflare R2 in production). Managed via the upload_media tool for MIME checks and size limits.",
      enabled: { find: true, create: false, update: false, delete: false },
    },
    messages: {
      description:
        "Contact-form inbox. Find via findMessages or the list_messages tool; toggle read with mark_message_read.",
      enabled: { find: true, create: false, update: false, delete: false },
    },
  },
  globals: {
    "site-settings": {
      description:
        "Site identity and profile: name, role, bio, availability, socials, stack, experience, education and section headings.",
      enabled: { find: true, update: true },
    },
  },
  mcp: {
    handlerOptions: {
      disableSse: true,
      verboseLogs: process.env.NODE_ENV !== "production",
    },
    serverOptions: {
      instructions:
        "Portfolio content server. Workflow: portfolio_overview first, upload_media for visuals, upsert_category/upsert_article/upsert_project to write (draft-first), set_publish_status to publish, list_messages/mark_message_read for the inbox. Drafts are never visible on the public site.",
      serverInfo: {
        name: "Natinium Portfolio",
        version: "1.0.0",
      },
    },
    tools: [...portfolioTools],
    prompts: [...portfolioPrompts],
  },
  userCollection: "users",
});
