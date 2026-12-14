import type { CollectionConfig } from "payload";

/**
 * Inbox for the public contact form. Anyone can submit (create), only
 * authenticated admins can read or mutate — so the REST/GraphQL surface
 * never leaks submissions to anonymous visitors.
 */
export const Messages: CollectionConfig = {
  slug: "messages",
  defaultSort: "-createdAt",
  admin: {
    useAsTitle: "email",
    group: "Contact",
    description: "Submissions from the contact form on the home page.",
  },
  access: {
    read: ({ req }) => Boolean(req.user),
    update: ({ req }) => Boolean(req.user),
    delete: ({ req }) => Boolean(req.user),
    create: () => true,
  },
  fields: [
    { name: "name", type: "text", required: true },
    { name: "email", type: "email", required: true },
    { name: "message", type: "textarea", required: true },
    {
      name: "read",
      type: "checkbox",
      label: "Marked as read",
      defaultValue: false,
      admin: { position: "sidebar" },
    },
  ],
};
