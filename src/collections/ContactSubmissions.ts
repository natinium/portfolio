import type { CollectionConfig } from "payload";

export const ContactSubmissions: CollectionConfig = {
  slug: "contact-submissions",
  admin: {
    useAsTitle: "subject",
  },
  access: {
    // The public contact form may create submissions; everything else stays admin-only.
    create: () => true,
  },
  disableDuplicate: true,
  fields: [
    {
      name: "name",
      type: "text",
      required: true,
    },
    {
      name: "email",
      type: "email",
      required: true,
    },
    {
      name: "subject",
      type: "text",
    },
    {
      name: "message",
      type: "textarea",
      required: true,
    },
    {
      name: "isRead",
      type: "checkbox",
      defaultValue: false,
      label: "Marked as read",
      admin: {
        position: "sidebar",
      },
    },
  ],
};
