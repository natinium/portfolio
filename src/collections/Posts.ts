import type { CollectionConfig } from "payload";

/**
 * Technical writeups rendered at /articles/[slug]. The rich body is a
 * blocks field so the admin can compose paragraphs, headings, code,
 * mermaid diagrams, figures, callouts and tables in any order.
 */
export const Posts: CollectionConfig = {
  slug: "posts",
  defaultSort: "-date",
  admin: {
    useAsTitle: "title",
    group: "Content",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "slug",
      type: "text",
      required: true,
      unique: true,
      admin: {
        position: "sidebar",
        description: "URL path segment — the article lives at /articles/<slug>.",
      },
    },
    {
      name: "tag",
      type: "text",
      required: true,
      admin: {
        position: "sidebar",
        description: "Category chip, e.g. Mobile Architecture / Backend & Systems.",
      },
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
              name: "preset",
              type: "select",
              options: [
                { label: "Sync Telemetry (outbox queue)", value: "sync-telemetry" },
                { label: "Latency Benchmark (bars)", value: "latency-benchmark" },
                { label: "Frame Profiler (120Hz trace)", value: "frame-profiler" },
                { label: "OTA Diff Bundle Sizes", value: "ota-diff-bundle" },
              ],
              admin: { description: "Auto-generated engineering chart." },
            },
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              admin: { description: "Optional real image — overrides the preset." },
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
