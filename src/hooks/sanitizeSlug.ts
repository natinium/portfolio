import type { FieldHook } from "payload";

/**
 * Normalize whatever the admin typed or pasted into a single clean URL segment
 * so collection slugs can never break the public routes:
 *
 * - a pasted path keeps only its last segment ("articles/test-article" → "test-article")
 * - lowercase; spaces and underscores become dashes
 * - anything outside a-z0-9- is dropped; dash runs collapse; edge dashes trim
 *
 * Runs in beforeValidate on create and update, so the value saved to the DB is
 * always the sanitized one. An input that sanitizes to nothing (e.g. "///")
 * returns an empty string, which trips the field's `required` validation
 * instead of saving a broken slug.
 */
export const sanitizeSlug: FieldHook = ({ value }) => {
  if (value === null || value === undefined || value === "") return value;
  if (typeof value !== "string") return value;

  const lowered = value.trim().toLowerCase();
  const segments = lowered.split("/").filter(Boolean);
  const candidate = segments.length > 0 ? segments[segments.length - 1] : lowered;

  return candidate
    .replace(/[\s_]+/g, "-")
    .replace(/[^a-z0-9-]/g, "")
    .replace(/-{2,}/g, "-")
    .replace(/^-+|-+$/g, "");
};
