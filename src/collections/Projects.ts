import type { CollectionConfig } from "payload";

/**
 * A portfolio case study. Everything on the home "Work" row, the dedicated
 * /projects/[slug] page and its specimen mockup is driven from this collection.
 */
export const Projects: CollectionConfig = {
  slug: "projects",
  defaultSort: "number",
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
        description: "URL path segment — the page lives at /projects/<slug>.",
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
      type: "text",
      required: true,
      admin: {
        description: "Filter tab label, e.g. Mobile Apps / Full Stack Web / DevTools.",
      },
    },
    { name: "year", type: "text", required: true },
    { name: "role", type: "text" },
    { name: "timeline", type: "text" },
    { name: "platform", type: "text" },
    {
      name: "mockupType",
      type: "select",
      label: "Specimen Mockup",
      required: true,
      defaultValue: "mobile",
      options: [
        { label: "Mobile Wallet (dark)", value: "mobile" },
        { label: "Web Telemetry Dashboard (dark)", value: "web" },
        { label: "Mobile Tracker (light)", value: "mobile-alt" },
        { label: "Terminal CLI (dark)", value: "terminal" },
      ],
      admin: {
        description: "Hand-drawn device specimen used on the home list and project hero.",
      },
    },
    {
      name: "coverImage",
      type: "upload",
      relationTo: "media",
      admin: {
        position: "sidebar",
        description: "Optional real screenshot — replaces the specimen mockup when set.",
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
          label: "Telemetry Figure",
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
              admin: { description: "Auto-generated engineering chart shown below the code." },
            },
            {
              name: "image",
              type: "upload",
              relationTo: "media",
              admin: { description: "Optional real figure image — overrides the preset." },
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
