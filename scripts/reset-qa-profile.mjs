/**
 * Resets admin-managed profile fields that still hold demo seed rows after
 * scripts/purge-demo-content.mjs (which intentionally leaves site_settings
 * untouched). Experience rows from the demo seed are removed; everything
 * else is left as the owner set it.
 *
 * Run:  node --env-file=.env scripts/reset-qa-profile.mjs
 */
import { getPayload } from "payload";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });
const settings = await payload.findGlobal({ slug: "site-settings" });

const experience = Array.isArray(settings.experience) ? settings.experience : [];
const qaRows = experience.filter((e) => /QA/i.test(`${e.company} ${e.summary} ${e.role}`));

if (experience.length > 0) {
  await payload.updateGlobal({ slug: "site-settings", data: { experience: [] } });
}

const education = settings.education ?? {};
const educationIsQa = /QA/i.test(`${education.school ?? ""} ${education.degree ?? ""}`);
if (educationIsQa) {
  await payload.updateGlobal({
    slug: "site-settings",
    data: { education: { degree: "", school: "", period: "" } },
  });
}

console.log("experience rows before:", experience.length, "| QA rows removed:", qaRows.length);
console.log("education QA values cleared:", educationIsQa, "| was:", JSON.stringify(education));
console.log(
  "socials:",
  (settings.socials ?? []).map((s) => `${s.label}=${s.handle}`).join(", ") || "(none)",
);
console.log(
  "principles:",
  (settings.principles ?? []).length,
  "| stack groups:",
  (settings.stack ?? []).length,
);
process.exit(0);
