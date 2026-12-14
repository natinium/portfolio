"use server";

import config from "@payload-config";
import { getPayload } from "payload";

export interface ContactFormState {
  status: "idle" | "success" | "error";
  message: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/**
 * Public contact form handler. Validates input, rejects honeypot spam,
 * and stores the submission in the `messages` collection (Neon Postgres
 * in production). Read access is admin-only, so submissions never leak
 * through the public REST/GraphQL API.
 */
export async function submitContact(
  _prev: ContactFormState,
  formData: FormData,
): Promise<ContactFormState> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();
  const honeypot = String(formData.get("company") ?? "").trim();

  if (honeypot) {
    // Pretend success to not tip off bots.
    return { status: "success", message: "Message received — I'll reply within 48 hours." };
  }

  if (!name || name.length > 120) {
    return { status: "error", message: "Please add your name (max 120 characters)." };
  }
  if (!EMAIL_RE.test(email) || email.length > 200) {
    return { status: "error", message: "Please use a valid email address." };
  }
  if (!message || message.length > 5000) {
    return { status: "error", message: "Please write a message (max 5000 characters)." };
  }

  try {
    const payload = await getPayload({ config });
    await payload.create({
      collection: "messages",
      data: { name, email, message, read: false },
    });
    return { status: "success", message: "Message received — I'll reply within 48 hours." };
  } catch {
    return {
      status: "error",
      message: "Something went wrong on my side. Please email me directly instead.",
    };
  }
}
