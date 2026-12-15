<div align="center">

# Natinium

**A developer-portfolio & blog platform with a full headless CMS — fork it, deploy it, make it yours in an afternoon.**

[![Live site](https://img.shields.io/badge/live-natinium.vercel.app-2563EB?style=flat-square)](https://natinium.vercel.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square)](https://nextjs.org)
[![Payload CMS](https://img.shields.io/badge/Payload_CMS-3-18181B?style=flat-square)](https://payloadcms.com)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38BDF8?style=flat-square)](https://tailwindcss.com)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square)](https://www.typescriptlang.org)
[![License: MIT](https://img.shields.io/badge/license-MIT-22C55E?style=flat-square)](LICENSE)

</div>

---

This is the code that powers **[natinium.vercel.app](https://natinium.vercel.app)** — my personal portfolio and engineering journal. Everything you see on the live site is content-managed: there is no hard-coded copy in the frontend. I open-sourced it because a self-hosted portfolio with a _real_ CMS is a thing most developers end up rebuilding over and over.

Fork it, point it at your own Postgres and object storage, and you have a production-grade portfolio + blog with an admin panel your future self will actually enjoy writing in.

| Writing                                  | Projects                                         | Article                                        |
| ---------------------------------------- | ------------------------------------------------ | ---------------------------------------------- |
| ![Home](.github/assets/preview-home.png) | ![Projects](.github/assets/preview-projects.png) | ![Article](.github/assets/preview-article.png) |

## Why this one

- **A real CMS, not markdown files** — Payload 3 admin at `/admin` runs on your own Postgres. Edit from any device, roll back, schedule, extend with Payload's plugin ecosystem.
- **Everything is content** — profile, bio, fact sheet, section headings, skill groups, social links, footer note: all editable globals. Forking into _your_ portfolio is an admin-panel session, not a refactor.
- **Built for long-form technical writing** — block-based articles with syntax-highlighted code (copy button included), Mermaid diagrams, figures with captions, callouts and tables. A floating dock, ⌘K command palette and category filters make it navigable.
- **Case studies, not just cards** — projects support metrics rows, cover imagery and rich content blocks, so you can tell the whole story of a shipped product.
- **Free-tier native** — designed end-to-end for Neon + Cloudflare R2 + Vercel free plans. Total running cost: $0.
- **Typed and disciplined** — TypeScript strict, Biome lint/format on every commit via husky + commitlint (conventional commits).

## Tech stack

| Layer            | Choice                                                                                   |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Framework        | Next.js 16 (App Router, Turbopack) + React 19                                            |
| CMS              | Payload 3 (admin UI, local API, block-based rich content)                                |
| Database         | PostgreSQL — [Neon](https://neon.tech) in production, embedded Postgres for local dev    |
| Media            | Cloudflare R2 via Payload's S3 storage adapter (local-disk fallback without credentials) |
| Styling          | Tailwind CSS 4, shadcn/ui primitives, Phosphor + Lucide icons                            |
| Rendering extras | Mermaid diagrams, highlight.js code blocks, sharp image processing                       |
| Quality          | TypeScript, Biome, husky, commitlint, lint-staged                                        |

## Quick start

Prereqs: **Node 20+** and npm. A database — the quickest is the bundled embedded Postgres.

```bash
git clone https://github.com/natinium/portfolio.git natinium && cd natinium
npm install
cp .env.example .env
```

Fill in `.env` (see [Environment variables](#environment-variables)). For a zero-setup local database:

```bash
npm run db          # boots an embedded PostgreSQL 17 on :54329
```

```bash
npm run dev         # http://localhost:3000 — admin at /admin
```

Open `/admin` and create your admin account (first visit only). Then, if you want to look around before writing your own content:

```bash
node --env-file=.env scripts/seed-demo-content.mjs     # demo posts, projects, categories
node --env-file=.env scripts/purge-demo-content.mjs    # …remove it all again later
```

## Deploying your own

The whole stack fits on free tiers. Three accounts, ten minutes.

### 1. Database — Neon

1. Create a project at [neon.tech](https://neon.tech) and copy the **pooled** connection string (`...-pooler...`).
2. Set it as `DATABASE_URI`.

### 2. Media — Cloudflare R2

1. In the Cloudflare dashboard, create an R2 bucket and an **R2 API token** with _Object Read & Write_ scope (R2 → Manage R2 API Tokens).
2. Fill the `S3_*` variables in `.env`. That's it — uploaded files are served through your app's own streaming route (`GET /api/media/file/<filename>`), so no public bucket settings are required.
3. _Optional, recommended in production:_ bind a public domain to the bucket (R2 → Settings → Public access — the free `r2.dev` dev domain or a custom domain) and set it as `NEXT_PUBLIC_R2_PUBLIC_URL`. Images are then served straight from R2 instead of proxied through the app. Redeploy after adding it.

### 3. Hosting — Vercel

1. Push your fork to GitHub and import it on [Vercel](https://vercel.com).
2. Add every variable from `.env` to the project's environment settings.
3. Deploy. The build runs `payload migrate` before `next build`, so the schema is created on first deploy and updated idempotently on every one after.

Branch model: `main` is production (auto-deploys), `dev` is the working branch.

## Environment variables

| Variable                                    | Required  | Description                                                                                                  |
| ------------------------------------------- | --------- | ------------------------------------------------------------------------------------------------------------ |
| `DATABASE_URI`                              | yes       | Postgres connection string (Neon pooled URL in production)                                                   |
| `PAYLOAD_SECRET`                            | yes       | Secret for Payload sessions/encryption — `openssl rand -hex 32`                                              |
| `S3_BUCKET`                                 | for media | R2 bucket name                                                                                               |
| `S3_ENDPOINT`                               | for media | `https://<account_id>.r2.cloudflarestorage.com`                                                              |
| `S3_REGION`                                 | for media | `auto`                                                                                                       |
| `S3_ACCESS_KEY_ID` / `S3_SECRET_ACCESS_KEY` | for media | R2 API token credentials                                                                                     |
| `NEXT_PUBLIC_R2_PUBLIC_URL`                 | optional  | Public bucket domain (r2.dev or custom) — serves media straight from R2 instead of the app's streaming route |

## Content management

| Collection / Global         | What it drives                                                                                         |
| --------------------------- | ------------------------------------------------------------------------------------------------------ |
| **Profile & Site** (global) | Identity, bio, fact sheet, availability, contact band, section headings, stack groups, socials, footer |
| **Posts**                   | Journal articles — blocks: paragraph, heading, code, mermaid, figure, callout, table                   |
| **Projects**                | Case studies with required cover image, metrics, categories                                            |
| **Categories**              | Taxonomy behind the writing/projects filters                                                           |
| **Messages**                | Contact-form inbox — readable only in the admin                                                        |
| **Media**                   | All uploads (R2 in production)                                                                         |

Articles and projects support **drafts**: anything saved as a draft stays invisible to the public until you hit Publish — the frontend and the public REST/GraphQL API only ever see published docs.

Useful utilities (all run with `node --env-file=.env`):

| Script                           | Purpose                                                        |
| -------------------------------- | -------------------------------------------------------------- |
| `scripts/seed-demo-content.mjs`  | Fill the site with clearly-marked demo content                 |
| `scripts/purge-demo-content.mjs` | Delete all demo content (keeps your admin account and profile) |
| `scripts/seed-categories.mjs`    | Seed the category taxonomy used by the filters                 |
| `scripts/reset-qa-profile.mjs`   | Reset profile fields after purging demo content                |
| `scripts/r2-smoke-test.mjs`      | PUT → HEAD → DELETE check against your R2 bucket               |
| `scripts/build-favicon.mjs`      | Rebuild favicon assets from `src/app/icon.svg`                 |
| `scripts/local-db.mjs`           | Start/stop the embedded local Postgres                         |
| `scripts/payload-cli.sh`         | Payload CLI wrapper (types, import map, migrations)            |

## Project structure

```
src/
  app/(frontend)/     Public site: home, /projects/[slug], /articles/[slug],
                      /stack, /cv, /contact
  app/(payload)/      Payload admin + API at /admin
  collections/        Posts, Projects, Categories, Messages, Media, Users
  globals/            SiteSettings (profile, headings, stack, socials)
  components/         frontend/ — design-system components (dock, command
                      palette, code blocks, mermaid renderer)
  hooks/              Field hooks (slug sanitization)
  lib/                Data loading + view-model mappers, MCP helpers
                      (markdown→blocks parser, SSRF guard, schemas)
  migrations/         Idempotent Postgres migrations (applied at build)
  plugins/            MCP server (tools, prompts, access wiring)
```

## AI content via MCP

The site ships with a built-in **MCP (Model Context Protocol) server** at `/api/mcp`, so you can write posts, projects and profile updates from Claude Code, Cursor or Claude Desktop — draft-first, with access control enforced end to end.

**How it works**

- Auth uses **MCP API keys** (admin → _MCP → API Keys_). Each key is bound to your user, and you can toggle every capability per key (find/create/update per collection, each custom tool, each prompt) — revoking one takes effect immediately.
- Collections are exposed **find-only**. All writes go through typed custom tools, and everything is **draft-first**: `upsert_article` / `upsert_project` land as drafts unless you pass `publish: true`, and publishing happens explicitly via `set_publish_status`. There is no delete tool — deletes stay manual in the admin.
- Every request runs through Payload's Local API with `overrideAccess: false`, so the real collection access rules always apply — the server can never read or write more than the key's user can.
- `upload_media` accepts base64 or a public https URL (SSRF-guarded, 4 MB limit, images only — no SVG) and stores it in your configured storage (Cloudflare R2 in production, local disk in dev).
- Articles can be authored in **plain Markdown**: a deterministic parser converts headings, paragraphs, `inline code`, fenced code blocks (`ts/js/go/dart/sql/yaml/python`, optionally `lang:filename`), ```mermaid diagrams, `![alt](media:<id>)` figures, `>` callouts and GFM tables into the site's exact content blocks.

**Tools** — 15 in total: five collection readers, two site-settings tools and eight workflow tools, plus two guided prompts.

| Tool                                                                   | What it does                                                                                |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| `findPosts` `findProjects` `findCategories` `findMedia` `findMessages` | Read/list docs per collection (list responses are slimmed to keep context windows clean)    |
| `findSiteSettings` / `updateSiteSettings`                              | Read or edit the profile global — bio, fact sheet, headings, socials, stack, experience     |
| `portfolio_overview`                                                   | Content inventory: counts, recent posts/projects, profile snapshot — the natural first call |
| `upsert_article`                                                       | Create or update a post from Markdown or block JSON (`publish: false` → draft)              |
| `upsert_project`                                                       | Create or update a project case study (`publish: false` → draft)                            |
| `upsert_category`                                                      | Create or update a category (kind + icon enums validated)                                   |
| `upload_media`                                                         | Upload an image (base64 or URL) and return its media id for figures/covers                  |
| `set_publish_status`                                                   | Publish or unpublish a post/project explicitly                                              |
| `list_messages` / `mark_message_read`                                  | Read the contact-form inbox and toggle read state                                           |
| prompts: `draft-technical-article`, `draft-project-case-study`         | Guided workflows that walk the model through the matching tool sequence                     |

**Set up a key**

1. Open `/admin` → **MCP → API Keys → Create New**.
2. Pick the capabilities the key should have — e.g. `find` on every collection, find + update on `site-settings` only if you want agents editing your profile, and the workflow tools you plan to use. Every checkbox can be flipped later; changes apply immediately.
3. Save the generated key in your password manager — it's encrypted at rest and won't be shown again.
4. Never commit `.mcp.json` or `.cursor/mcp.json` — both paths are already git-ignored.

**Connect a client**

The endpoint is Streamable HTTP: `https://your-site.vercel.app/api/mcp` (locally: `http://localhost:3000/api/mcp`). Send the key as `Authorization: Bearer <MCP API key>`.

Claude Code — `.mcp.json` at the project root (git-ignored by default):

```json
{
  "mcpServers": {
    "portfolio": {
      "type": "http",
      "url": "https://your-site.vercel.app/api/mcp",
      "headers": { "Authorization": "Bearer <YOUR-MCP-KEY>" }
    }
  }
}
```

Or one line: `claude mcp add --transport http portfolio https://your-site.vercel.app/api/mcp --header "Authorization: Bearer <YOUR-MCP-KEY>"`.

Cursor — same JSON in `.cursor/mcp.json`. Claude Desktop — put the same server object under `mcpServers` in `claude_desktop_config.json` (or use [`mcp-remote`](https://www.npmjs.com/package/mcp-remote) if your build doesn't support HTTP transports).

Quick sanity check from a terminal:

```bash
npx @modelcontextprotocol/inspector --cli https://your-site.vercel.app/api/mcp \
  --header "Authorization: Bearer <YOUR-MCP-KEY>" --method tools/list
```

## Contributing

Issues and PRs are welcome. The repo uses conventional commits (`feat:`, `fix:`, `chore:` …) enforced by commitlint; Biome formats and lints staged files on commit.

## License

[MIT](LICENSE) — free for personal and commercial use. If it helped you ship your own portfolio, a star is always appreciated.

---

Built and maintained by [Natnael Mesele](https://natinium.vercel.app) — full stack & mobile engineer.
