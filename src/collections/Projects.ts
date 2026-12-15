import type { CollectionConfig } from "payload";
import { sanitizeSlug } from "../hooks/sanitizeSlug";

/**
 * A portfolio case study. Everything on the Projects page and the dedicated
 * /projects/[slug] page is driven from this collection — images come from the
 * Media collection (Cloudflare R2 uploads) so every card shows real
 * screenshots. Categories are a real relationship to the Categories
 * collection, so the project tabs are fully admin-managed.
 */
export const Projects: CollectionConfig = {
  slug: "projects",
  defaultSort: "number",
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
          "Just the URL segment, e.g. my-project. The site adds /projects/ automatically — pasted paths, spaces and capitals are cleaned up on save.",
      },
    },
    {
      name: "number",
      type: "text",
      label: "Display Number",
      defaultValue: "01",
      admin: {
        position: "sidebar",
        description: "Index shown in the mono eyebrow, e.g. 01.",
      },
    },
    { name: "title", type: "text", required: true },
    { name: "subtitle", type: "text", required: true },
    {
      name: "category",
      type: "relationship",
      relationTo: "categories",
      required: true,
      admin: {
        description:
          "Project tab, e.g. Mobile Apps / Full Stack Web / DevTools — manage the list in the Taxonomy section.",
      },
      filterOptions: { kind: { equals: "project" } },
    },
    { name: "year", type: "text", required: true },
    { name: "role", type: "text" },
    { name: "timeline", type: "text" },
    { name: "platform", type: "text" },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      required: true,
      admin: {
        position: "sidebar",
        description:
          "Real product screenshot / artwork. Shown on the home card and the project hero — upload it to Media first.",
      },
    },
    { name: "repoUrl", type: "text", admin: { position: "sidebar" } },
    { name: "liveUrl", type: "text", admin: { position: "sidebar" } },
    {
      name: "stack",
      type: "text",
      hasMany: true,
      admin: { description: "Technology tags, e.g. React Native, Go, PostgreSQL." },
    },
    {
      name: "summary",
      type: "textarea",
      required: true,
      admin: { description: "One-paragraph summary used on the home project row." },
    },
    {
      name: "metrics",
      type: "array",
      labels: { singular: "Metric", plural: "Metrics" },
      fields: [
        { name: "label", type: "text", required: true },
        { name: "value", type: "text", required: true },
      ],
    },
    {
      name: "caseStudy",
      type: "group",
      fields: [
        {
          name: "problem",
          type: "textarea",
          admin: { description: "01 — The problem section." },
        },
        {
          name: "architecture",
          type: "textarea",
          admin: { description: "02 — Architecture narrative." },
        },
        {
          name: "mermaid",
          type: "code",
          admin: {
            description:
              "Mermaid diagram source (sequenceDiagram / flowchart). Leave empty to hide the diagram.",
          },
        },
        {
          name: "codeSnippet",
          type: "group",
          label: "Code Artifact",
          fields: [
            { name: "filename", type: "text" },
            {
              name: "lang",
              type: "select",
              defaultValue: "typescript",
              options: ["typescript", "javascript", "go", "dart", "sql", "yaml", "python"],
            },
            { name: "code", type: "code" },
          ],
        },
        {
          name: "figure",
          type: "group",
          label: "Figure",
          fields: [
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              admin: { description: "Real figure image shown below the code artifact." },
            },
            { name: "alt", type: "text" },
            { name: "caption", type: "text" },
          ],
        },
        {
          name: "highlights",
          type: "array",
          labels: { singular: "Highlight", plural: "Highlights" },
          fields: [{ name: "text", type: "textarea", required: true }],
        },
        {
          name: "outcome",
          type: "textarea",
          admin: { description: "Final production-impact quote rendered as a blockquote." },
        },
      ],
    },
  ],
};
