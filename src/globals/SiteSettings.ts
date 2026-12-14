import type { GlobalConfig } from "payload";

/**
 * Single global holding everything shown across the portfolio shell, views,
 * CV page and contact — all editable from the admin sidebar.
 */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Profile & Site",
  admin: {
    group: "Settings",
    description:
      "Identity, sidebar profile, stack, principles, experience, education and contact copy rendered across the site.",
  },
  access: {
    read: () => true,
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Identity",
          fields: [
            { name: "name", type: "text", required: true },
            {
              name: "initials",
              type: "text",
              required: true,
              maxLength: 3,
              admin: {
                description:
                  "Shown in the dock avatar, sidebar fallback portrait and article author chip.",
              },
            },
            {
              name: "avatar",
              type: "upload",
              relationTo: "media",
              admin: {
                description:
                  "Portrait shown in the left sidebar and on article pages. Upload a square photo to Media first — leave empty to use the initials fallback tile.",
              },
            },
            {
              name: "role",
              type: "text",
              required: true,
              admin: { description: "e.g. Full Stack & Mobile App Developer" },
            },
            {
              name: "bio",
              type: "textarea",
              required: true,
              admin: { description: "Sidebar bio paragraph. Also used as the CV summary." },
            },
            { name: "email", type: "email", required: true },
            { name: "location", type: "text", required: true, defaultValue: "Remote · GMT+3" },
            {
              name: "availability",
              type: "text",
              required: true,
              admin: { description: "Green status pill, e.g. Available Q1/Q2." },
            },
            {
              name: "cvUrl",
              type: "text",
              admin: {
                description:
                  "Optional direct link to a hosted PDF CV. When set, the dock CV button opens this URL instead of the built-in printable /cv page.",
              },
            },
          ],
        },
        {
          label: "Fact Sheet",
          fields: [
            { name: "yearsExperience", type: "text", admin: { description: "e.g. 6+ yrs" } },
            { name: "appsShipped", type: "text", admin: { description: "e.g. 14 shipped" } },
            {
              name: "focus",
              type: "text",
              admin: { description: "Sidebar Focus row, e.g. iOS / Android & Distributed APIs." },
            },
          ],
        },
        {
          label: "View Headings",
          fields: [
            {
              name: "writingEyebrow",
              type: "text",
              defaultValue: "Engineering Journal",
              admin: { description: "Mono eyebrow above the Writing page title." },
            },
            {
              name: "writingTitle",
              type: "text",
              defaultValue: "Technical Writeups",
              admin: { description: "Title of the Writing page." },
            },
            {
              name: "writingSearchPlaceholder",
              type: "text",
              defaultValue: "Search writeups...",
              admin: { description: "Placeholder of the article search input." },
            },
            {
              name: "workEyebrow",
              type: "text",
              defaultValue: "Selected Work",
              admin: { description: "Mono eyebrow above the Projects page title." },
            },
            {
              name: "workTitle",
              type: "text",
              defaultValue: "Projects & Showcases",
              admin: { description: "Title of the Projects page." },
            },
            {
              name: "stackEyebrow",
              type: "text",
              defaultValue: "Toolkit & Craft",
              admin: { description: "Mono eyebrow above the Stack page title." },
            },
            {
              name: "stackTitle",
              type: "text",
              defaultValue: "Engineering Stack",
              admin: { description: "Title of the Stack page." },
            },
            {
              name: "stackIntro",
              type: "textarea",
              defaultValue:
                "Technologies and architectural defaults I rely on to take mobile and web products from zero to production.",
              admin: { description: "Paragraph under the Stack page title." },
            },
            {
              name: "contactEyebrow",
              type: "text",
              defaultValue: "Get in Touch",
              admin: { description: "Mono eyebrow above the Contact headline." },
            },
          ],
        },
        {
          label: "Contact Band",
          fields: [
            {
              name: "contactHeadline",
              type: "textarea",
              required: true,
              admin: { description: "Large headline on the Contact page." },
            },
            {
              name: "contactIntro",
              type: "textarea",
              admin: {
                description:
                  "Paragraph under the contact headline, e.g. what kind of work to reach out about.",
              },
            },
            {
              name: "socials",
              type: "array",
              labels: { singular: "Social Link", plural: "Social Links" },
              fields: [
                { name: "label", type: "text", required: true },
                {
                  name: "icon",
                  type: "select",
                  required: true,
                  defaultValue: "github-logo",
                  options: ["github-logo", "x-logo", "linkedin-logo", "envelope", "globe"],
                },
                { name: "handle", type: "text", admin: { description: "e.g. @natinium" } },
                { name: "url", type: "text", required: true },
              ],
            },
          ],
        },
        {
          label: "Stack & Principles",
          fields: [
            {
              name: "stack",
              type: "array",
              labels: { singular: "Group", plural: "Groups" },
              admin: { description: "Rendered on the Stack page and summarized on the CV." },
              fields: [
                { name: "area", type: "text", required: true },
                {
                  name: "description",
                  type: "textarea",
                  admin: { description: "One line about what this group covers." },
                },
                { name: "items", type: "text", hasMany: true, required: true },
              ],
            },
            {
              name: "principles",
              type: "array",
              labels: { singular: "Principle", plural: "Principles" },
              admin: { description: "Guiding principles listed under the Stack page." },
              fields: [
                { name: "title", type: "text", required: true },
                { name: "detail", type: "textarea", required: true },
              ],
            },
          ],
        },
        {
          label: "Experience & Education",
          fields: [
            {
              name: "experience",
              type: "array",
              labels: { singular: "Role", plural: "Roles" },
              admin: { description: "Rendered on the printable CV page, most recent first." },
              fields: [
                { name: "role", type: "text", required: true },
                { name: "company", type: "text", required: true },
                {
                  name: "period",
                  type: "text",
                  required: true,
                  admin: { description: "e.g. 2024 — Present" },
                },
                { name: "summary", type: "textarea", required: true },
              ],
            },
            {
              name: "education",
              type: "group",
              fields: [
                {
                  name: "degree",
                  type: "text",
                  admin: { description: "e.g. B.Sc. in Software Engineering" },
                },
                { name: "school", type: "text" },
                { name: "period", type: "text", admin: { description: "e.g. 2016 — 2020" } },
              ],
            },
          ],
        },
      ],
    },
  ],
};
