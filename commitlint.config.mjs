/**
 * Conventional Commits enforcement.
 * Format: type(scope): message
 * e.g. feat(projects): add project card grid with R2 images
 *
 * Allowed types (from @commitlint/config-conventional):
 * build, chore, ci, docs, feat, fix, perf, refactor, revert, style, test
 */
export default {
  extends: ["@commitlint/config-conventional"],
};
