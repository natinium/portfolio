import type { CollectionConfig } from "payload";

export const Skills: CollectionConfig = {
  slug: "skills",
  admin: {
    useAsTitle: "name",
    defaultSort: "order",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "category",
      type: "select",
      required: true,
      defaultValue: "frontend",
      options: [
        { label: "Frontend", value: "frontend" },
        { label: "Backend", value: "backend" },
        { label: "Tools & DevOps", value: "tools" },
        { label: "Design", value: "design" },
        { label: "Other", value: "other" },
      ],
    },
    {
      name: "proficiency",
      type: "select",
      defaultValue: "advanced",
      options: [
        { label: "Familiar", value: "familiar" },
        { label: "Intermediate", value: "intermediate" },
        { label: "Advanced", value: "advanced" },
        { label: "Expert", value: "expert" },
      ],
    },
    {
      name: "icon",
      type: "text",
      admin: {
        description: "Optional icon identifier used by the frontend (e.g. lucide name).",
      },
    },
    {
      name: "featured",
      type: "checkbox",
      defaultValue: false,
      admin: {
        position: "sidebar",
        description: "Featured skills are highlighted on the homepage.",
      },
    },
    {
      name: "order",
      type: "number",
      defaultValue: 0,
      admin: {
        position: "sidebar",
        description: "Lower numbers appear first.",
      },
    },
  ],
};
