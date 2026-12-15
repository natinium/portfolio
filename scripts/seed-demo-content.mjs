/**
 * Seeds clearly-marked demo content so a fresh install has something to look
 * at: two posts, two projects, categories and a QA- avatar image. All records
 * are prefixed "QA-" (or "Demo") and are removed again in one go with
 * scripts/purge-demo-content.mjs. Requires the bundled payload config:
 * run `bash scripts/payload-cli.sh generate:types` once so .payload-build
 * exists before using this script.
 *
 * Run:  node --env-file=.env scripts/seed-demo-content.mjs
 */
import { getPayload } from "payload";
import sharp from "sharp";
import config from "../.payload-build/payload.config.mjs";

const payload = await getPayload({ config });

async function makeImage(bg, label, accent = "#2563EB") {
  const svg = Buffer.from(
    `<svg width="1200" height="750" xmlns="http://www.w3.org/2000/svg">
      <rect width="1200" height="750" fill="${bg}"/>
      <rect x="0" y="690" width="1200" height="60" fill="${accent}"/>
      <text x="48" y="140" font-family="monospace" font-size="44" font-weight="bold" fill="#ffffff">${label}</text>
      <text x="48" y="200" font-family="monospace" font-size="26" fill="#ffffff" opacity="0.75">QA sample · not real content</text>
      <rect x="48" y="280" width="1104" height="360" fill="#ffffff" opacity="0.08" rx="18"/>
      <circle cx="180" cy="460" r="64" fill="${accent}"/>
      <rect x="290" y="400" width="560" height="24" rx="12" fill="#ffffff" opacity="0.35"/>
      <rect x="290" y="450" width="420" height="24" rx="12" fill="#ffffff" opacity="0.25"/>
      <rect x="290" y="500" width="500" height="24" rx="12" fill="#ffffff" opacity="0.18"/>
    </svg>`,
  );
  return sharp(svg).png().toBuffer();
}

const upload = async (buffer, name, alt) =>
  payload.create({
    collection: "media",
    data: { alt },
    file: { data: buffer, mimetype: "image/png", name, size: buffer.length },
  });

const cats = await payload.find({ collection: "categories", limit: 100 });
const cat = (title) => cats.docs.find((c) => c.title === title)?.id;

// --- avatar ---
const avatarSvg = Buffer.from(
  `<svg width="600" height="600" xmlns="http://www.w3.org/2000/svg">
    <rect width="600" height="600" fill="#E7E7E2"/>
    <circle cx="300" cy="230" r="110" fill="#181817"/>
    <path d="M300 360 a150 150 0 0 1 150 150 L150 510 a150 150 0 0 1 150 -150 Z" fill="#181817"/>
    <circle cx="300" cy="560" r="26" fill="#2563EB"/>
  </svg>`,
);
const avatarPng = await sharp(avatarSvg).png().toBuffer();
const avatar = await upload(avatarPng, "qa-avatar.png", "QA portrait placeholder");

const settings = await payload.findGlobal({ slug: "site-settings" });
await payload.updateGlobal({
  slug: "site-settings",
  data: {
    // Identity fields are required by the global itself — fill them with demo
    // values on fresh installs (purge-demo-content keeps site_settings, so
    // re-seeding over an owner-configured profile would still keep their data
    // because every key below is only applied when the field is still empty).
    name: settings.name || "QA Demo Owner",
    initials: settings.initials || "QA",
    role: settings.role || "Full Stack & Mobile Engineer",
    bio:
      settings.bio ||
      "Demo bio for the QA seed — replace it with your own story in the admin Identity tab.",
    email: settings.email || "demo@example.com",
    availability: settings.availability || "Available for new projects",
    yearsExperience: settings.yearsExperience || "6+ yrs",
    appsShipped: settings.appsShipped || "14 shipped",
    focus: settings.focus || "iOS / Android & Distributed APIs",
    contactHeadline:
      settings.contactHeadline || "Demo contact headline — have something to build? Let's talk.",
    avatar: avatar.id,
    contactIntro:
      "Available for zero-to-one mobile builds, distributed backend architecture, and technical advisory. Send a quick note below or email me directly.",
    principles: [
      {
        title: "Local-First by Default",
        detail:
          "Write user intent to local persistence before touching the network so gestures always resolve instantly.",
      },
      {
        title: "Boring, Observable Infrastructure",
        detail:
          "Prefer one modular service and a relational core over premature microservice sprawl.",
      },
      {
        title: "UI Thread Discipline",
        detail: "Never block the frame budget with bridge work during pan or scroll gestures.",
      },
    ],
    experience: [
      {
        role: "Senior Full Stack & Mobile Engineer",
        company: "QA Sample Co",
        period: "2024 — Present",
        summary: "QA sample role used for visual verification of the CV page.",
      },
      {
        role: "Founding Engineer",
        company: "QA Grid Telemetry",
        period: "2022 — 2024",
        summary: "QA sample role used for visual verification of the CV page.",
      },
    ],
    education: {
      degree: "B.Sc. in Software Engineering",
      school: "QA Institute of Technology",
      period: "2016 — 2020",
    },
    stack: [
      {
        area: "Mobile Engineering",
        description: "Native-feel cross-platform apps, widgets, and local persistence.",
        items: [
          "React Native",
          "Expo SDK",
          "Flutter & Dart",
          "SwiftUI Widgets",
          "SQLite",
          "Reanimated 3",
        ],
      },
      {
        area: "Backend & Web",
        description: "Predictable APIs, strict type safety, and modular services.",
        items: ["TypeScript", "Next.js", "Go", "PostgreSQL", "Redis", "WebSockets"],
      },
      {
        area: "Cloud & Delivery",
        description: "Zero-downtime releases and observability.",
        items: ["Docker", "Fly.io", "Cloudflare Workers & R2", "GitHub Actions", "OpenTelemetry"],
      },
    ],
  },
});
console.log("site-settings updated with avatar + principles + experience");

const cover1 = await upload(
  await makeImage("#141413", "QA / Pulse Ledger"),
  "qa-cover-1.png",
  "QA cover one",
);
const cover2 = await upload(
  await makeImage("#1D4ED8", "QA / Trace Deck", "#0EA5E9"),
  "qa-cover-2.png",
  "QA cover two",
);

const project1 = await payload.create({
  collection: "projects",
  draft: false, // explicit: published, never a hidden draft
  data: {
    slug: "qa-pulse-ledger",
    number: "01",
    title: "QA Pulse Ledger",
    subtitle: "Offline-First Sample Wallet & POS",
    category: cat("Mobile Apps"),
    year: "2026",
    role: "QA Sample Architect",
    timeline: "5 Months",
    platform: "iOS, Android & Go Ledger",
    coverImage: cover1.id,
    repoUrl: "https://github.com/natinium",
    liveUrl: "https://vercel.com",
    stack: ["React Native", "Expo", "Go", "PostgreSQL"],
    summary:
      "QA sample project used to verify project cards, tabs and the case study page. Safe to delete.",
    metrics: [
      { label: "Crash-free", value: "99.98%" },
      { label: "API p95", value: "42ms" },
      { label: "Monthly Active", value: "180k+" },
    ],
    caseStudy: {
      problem: "QA sample problem paragraph used to verify the problem section rendering.",
      architecture:
        "QA sample architecture paragraph. The mermaid diagram below verifies diagram rendering.",
      mermaid: `sequenceDiagram
    participant UI as Mobile UI
    participant DB as SQLite Outbox
    participant API as Go Ledger API
    UI->>DB: Insert outbox (UUIDv7)
    DB-->>UI: Commit (optimistic)
    UI->>API: POST /transfers
    API-->>UI: 200 OK (Signed receipt)`,
      codeSnippet: {
        filename: "qa/sample.go",
        lang: "go",
        code: 'func QA() string {\n\treturn "sample"\n}',
      },
      figure: {
        image: cover2.id,
        alt: "QA figure",
        caption: "Fig — QA sample figure for visual verification.",
      },
      highlights: [
        { text: "QA highlight one — verifies the highlight list." },
        { text: "QA highlight two — verifies the highlight list." },
      ],
      outcome: "QA outcome quote verifying the blockquote styling.",
    },
  },
});

const project2 = await payload.create({
  collection: "projects",
  draft: false, // explicit: published, never a hidden draft
  data: {
    slug: "qa-trace-deck",
    number: "02",
    title: "QA Trace Deck",
    subtitle: "Sample Observability Workspace",
    category: cat("Full Stack Web"),
    year: "2025",
    role: "QA Sample Founder",
    timeline: "4 Months",
    platform: "Web Workspace",
    coverImage: cover2.id,
    stack: ["TypeScript", "Next.js", "ClickHouse"],
    summary: "QA sample project used to verify the second tab and card layout. Safe to delete.",
    metrics: [
      { label: "Daily Spans", value: "40M+" },
      { label: "Query Speed", value: "140ms" },
      { label: "Bundle", value: "38KB" },
    ],
  },
});

const post1 = await payload.create({
  collection: "posts",
  draft: false, // explicit: published, never a hidden draft
  data: {
    slug: "qa-offline-first-sync",
    title: "QA — Offline-First Sync Without Losing Your Mind",
    excerpt:
      "QA sample article used to verify cards, category filters, search and the article page. Safe to delete.",
    category: cat("Mobile Architecture"),
    date: "2026-11-18T00:00:00.000Z",
    readTime: "8 min",
    coverImage: cover1.id,
    content: [
      {
        blockType: "paragraph",
        text: "QA sample paragraph with `inline code` to verify the InlineRichText rendering.",
      },
      { blockType: "heading", text: "Why naive retry loops fail" },
      {
        blockType: "paragraph",
        text: "QA sample paragraph under a heading so the table of contents has an anchor.",
      },
      {
        blockType: "code",
        filename: "qa/outbox.ts",
        lang: "typescript",
        code: "export async function enqueue(q: Queue, item: Item) {\n  await q.push(item);\n}",
      },
      {
        blockType: "mermaid",
        code: `flowchart LR
    A[UI] --> B[Outbox]
    B --> C[API]`,
        caption: "Figure — QA sample mermaid diagram.",
      },
      { blockType: "callout", text: "QA sample callout — rule of thumb rendering." },
      {
        blockType: "table",
        headers: ["Approach", "Safe", "Risk"],
        rows: [{ cells: ["Direct fetch", "No", "High"] }, { cells: ["Outbox", "Yes", "Zero"] }],
      },
    ],
  },
});

const post2 = await payload.create({
  collection: "posts",
  draft: false, // explicit: published, never a hidden draft
  data: {
    slug: "qa-boring-go-postgres",
    title: "QA — One Boring Go Binary & Postgres",
    excerpt: "Second QA sample article to verify multiple categories and the projects link row.",
    category: cat("Backend & Systems"),
    date: "2026-10-29T00:00:00.000Z",
    readTime: "6 min",
    content: [
      {
        blockType: "paragraph",
        text: "QA sample paragraph for the second article (no cover image — verifies the fallback tile).",
      },
    ],
  },
});

console.log("QA content created:");
console.log("  avatar media:", avatar.id);
console.log("  projects:", project1.slug, project2.slug);
console.log("  posts:", post1.slug, post2.slug);
process.exit(0);
