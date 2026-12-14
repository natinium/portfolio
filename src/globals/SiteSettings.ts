import type { GlobalConfig } from "payload";

/**
 * Single global holding everything shown in the masthead, hero, contact
 * band and footer of the portfolio — all editable from the admin sidebar.
 */
export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Profile & Site",
  admin: {
    group: "Content",
    description: "Identity, hero copy, availability and skill groups rendered on the home page.",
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
              admin: { description: "Shown in the home-dock avatar and article author chip." },
            },
            {
              name: "role",
              type: "text",
              required: true,
              admin: { description: "e.g. Full Stack & Mobile Engineer" },
            },
            {
              name: "bio",
              type: "textarea",
              required: true,
              admin: { description: "Hero paragraph under the headline." },
            },
            { name: "email", type: "email", required: true },
            { name: "location", type: "text", required: true, defaultValue: "Remote · GMT+3" },
            {
              name: "availability",
              type: "text",
              required: true,
              admin: { description: "Green status pill in the masthead, e.g. Available Q1/Q2." },
            },
          ],
        },
        {
          label: "Hero Headline",
          fields: [
            {
              name: "heroTitlePlain",
              type: "text",
              required: true,
              admin: { description: "First, dark part of the H1, e.g. Engineering resilient" },
            },
            {
              name: "heroTitleAccent",
              type: "text",
              required: true,
              admin: { description: "Grey accent part, e.g. full-stack systems" },
            },
            {
              name: "heroTitleRest",
              type: "text",
              required: true,
              admin: { description: "Trailing dark part, e.g. and fluid mobile software." },
            },
          ],
        },
        {
          label: "Fact Sheet",
          fields: [
            { name: "yearsExperience", type: "text", admin: { description: "e.g. 6+ yrs" } },
            { name: "appsShipped", type: "text", admin: { description: "e.g. 14 shipped" } },
            { name: "focus", type: "text" },
            { name: "craft", type: "text" },
          ],
        },
        {
          label: "Contact Band",
          fields: [
            {
              name: "contactHeadline",
              type: "textarea",
              required: true,
              admin: { description: "Large closing headline above the contact form." },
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
          label: "Skill Groups",
          fields: [
            {
              name: "stack",
              type: "array",
              labels: { singular: "Group", plural: "Groups" },
              admin: { description: "Three columns in the Capabilities section." },
              fields: [
                { name: "area", type: "text", required: true },
                { name: "items", type: "text", hasMany: true, required: true },
              ],
            },
          ],
        },
      ],
    },
  ],
};
