import type { CollectionConfig } from "payload";
import { sanitizeSlug } from "../hooks/sanitizeSlug";

/**
 * Technical writeups rendered at /articles/[slug]. The rich body is a
 * blocks field so the admin can compose paragraphs, headings, code,
 * mermaid diagrams, figures, callouts and tables in any order. Card images
 * come from the Media collection (Cloudflare R2 uploads). Categories are a
 * real relationship to the Categories collection, so the site filters are
 * fully admin-managed.
 */
export const Posts: CollectionConfig = {
  slug: "posts",
  defaultSort: "-date",
  admin: {
    useAsTitle: "title",
    group: "Content",
  },
  /**
   * Drafts: AI/MCP content lands as `draft` first and only appears on the
   * public site once published. The public REST/GraphQL surface and the
   * frontend both filter to `_status: published` for anonymous requests.
   */
  versions: {
    drafts: true,
  },
  access: {
    read: ({ req }) => {
      if (req.user) return true;
      return { _status: { equals: "published" } };
    },
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      hooks: {
        beforeValidate: [sanitizeSlug],
      },
      admin: {
        position: "sidebar",
        description:
          "Just the URL segment, e.g. test-article. The site adds /articles/ automatically — pasted paths, spaces and capitals are cleaned up on save.",
      },
    },
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      required: true,
      admin: {
        position: "sidebar",
        description: "Article category — manage the list in the Taxonomy section.",
      },
      filterOptions: { kind: { equals: "post" } },
    },
    { name: "readTime", type: "text", admin: { position: "sidebar", description: "e.g. 8 min" } },
    { name: "title", type: "text", required: true },
    {
      name: "excerpt",
      type: "textarea",
      required: true,
      admin: { description: "Standfirst shown on the home ledger and article header." },
    },
    { name: "date", type: "date", required: true, admin: { position: "sidebar" } },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      admin: {
        position: "sidebar",
        description:
          "Card image shown as the thumbnail on the home article list and as the article hero.",
      },
    },
    {
      name: "content",
      type: "blocks",
      required: true,
      blocks: [
        {
          slug: "paragraph",
          labels: { singular: "Paragraph", plural: "Paragraphs" },
          fields: [
            {
              name: "text",
              type: "textarea",
              required: true,
              admin: { description: "Wrap words in `backticks` for inline code." },
            },
          ],
        },
        {
          slug: "heading",
          labels: { singular: "Heading", plural: "Headings" },
          fields: [{ name: "text", type: "text", required: true }],
        },
        {
          slug: "code",
          labels: { singular: "Code Block", plural: "Code Blocks" },
          fields: [
            { name: "filename", type: "text" },
            {
              name: "lang",
              type: "select",
              defaultValue: "typescript",
              options: ["typescript", "javascript", "go", "dart", "sql", "yaml", "python"],
            },
            { name: "code", type: "code", required: true },
          ],
        },
        {
          slug: "mermaid",
          labels: { singular: "Mermaid Diagram", plural: "Mermaid Diagrams" },
          fields: [
            { name: "code", type: "code", required: true },
            { name: "caption", type: "text" },
          ],
        },
        {
          slug: "figure",
          labels: { singular: "Figure", plural: "Figures" },
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              admin: { description: "Real image from the Media collection." },
            },
            { name: "alt", type: "text" },
            { name: "caption", type: "text" },
          ],
        },
        {
          slug: "callout",
          labels: { singular: "Callout", plural: "Callouts" },
          fields: [
            {
              name: "text",
              type: "textarea",
              required: true,
              admin: { description: "Punchy rule-of-thumb rendered as an accent blockquote." },
            },
          ],
        },
        {
          slug: "table",
          labels: { singular: "Table", plural: "Tables" },
          fields: [
            { name: "headers", type: "text", hasMany: true, required: true },
            {
              name: "rows",
              type: "array",
              labels: { singular: "Row", plural: "Rows" },
              fields: [{ name: "cells", type: "text", hasMany: true, required: true }],
            },
          ],
        },
      ],
    },
  ],
};
