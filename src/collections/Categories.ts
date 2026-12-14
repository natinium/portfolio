import type { CollectionConfig } from "payload";
import { sanitizeSlug } from "../hooks/sanitizeSlug";

/**
 * Real, admin-managed taxonomy. Articles and projects each hold a
 * relationship to this collection, so the category lists rendered in the
 * right sidebar and on the Projects page (with live counts) are always
 * derived from actual database content — never hardcoded.
 *
 * `kind` separates article categories from project categories so the
 * relationship fields can filter the options each content type can pick.
 */
export const Categories: CollectionConfig = {
  slug: "categories",
  admin: {
    useAsTitle: "title",
    group: "Taxonomy",
    description:
      "Categories for articles and projects. Add one here and it appears instantly in the site filters.",
  },
  defaultSort: "title",
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "title",
      type: "text",
      required: true,
      admin: { description: "Display label, e.g. Mobile Architecture." },
    },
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
          "Stable id used by the category filter links, e.g. mobile-architecture — spaces, capitals and pasted paths are cleaned up on save.",
      },
    },
    {
      name: "kind",
      type: "select",
      required: true,
      defaultValue: "post",
      admin: {
        position: "sidebar",
        description:
          "Article categories power the Writing filters; project categories power the Projects tabs.",
      },
      options: [
        { label: "Article category", value: "post" },
        { label: "Project category", value: "project" },
      ],
    },
    {
      name: "icon",
      type: "select",
      defaultValue: "article",
      admin: {
        position: "sidebar",
        description: "Phosphor icon shown next to the category name.",
      },
      options: [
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
      ],
    },
    {
      name: "description",
      type: "textarea",
      admin: { description: "Optional. Shown as helper text in the admin only." },
    },
  ],
};
