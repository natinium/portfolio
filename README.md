# Portfolio — Natnael Mesele

Personal portfolio + CMS. Next.js 16 (App Router, Turbopack), Payload 3,
PostgreSQL (Neon in production), Cloudflare R2 for media, Tailwind 4,
Biome, husky + commitlint.

## Structure

```
src/
  app/(frontend)/    Public site: home, /projects/[slug], /articles/[slug]
  app/(payload)/     Payload admin at /admin
  collections/       Projects, Posts, Messages, Media, Users
  globals/           SiteSettings global (profile, hero, section copy, skills, socials)
  components/        frontend/ = design-system components ported from the
                     approved single-file design (dock, palette, code blocks,
                     mermaid)
  lib/               Payload data loading + view-model mappers
  migrations/        Idempotent Postgres migrations (applied at build)
```

## Local development

```bash
cp .env.example .env                # fill in values (see file)
npm run dev                         # http://localhost:3000 (admin: /admin)
```

`scripts/payload-cli.sh generate:types` / `generate:importmap` / `migrate`
wraps the Payload CLI so it runs headlessly on modern Node.

## Content management

Everything visible is editable in the admin (`/admin`) — no content is
hard-coded in the frontend:

- **Profile & Site** — identity, hero headline, section headings/eyebrows
  ("Sections" tab), fact sheet, contact band, skill groups, social links,
  footer note
- **Projects** — case studies with a required cover image from Media
  (metrics, mermaid diagrams, code artifacts, figures)
- **Posts** — technical writeups with an optional card/hero image from Media,
  composed from blocks (paragraph, heading, code, mermaid, figure, callout,
  table)
- **Messages** — contact-form inbox (public cannot read; admin marks read)
- **Media** — all images, uploaded to Cloudflare R2 when the `S3_*` env vars
  are present

Media uploads go to the Cloudflare R2 bucket `portfolio-media` via the
S3-compatible API once the `S3_*` environment variables are present.

## Resetting demo content

`node --env-file=.env scripts/purge-demo-content.mjs` deletes all projects,
posts, messages and media (admin user and profile are kept).

## Production

- Hosted on Vercel, database on Neon (pooled connection string).
- Build command runs `payload migrate` (idempotent) before `next build`,
  so new collections are created on deploy without touching existing data.
- Branch model: `dev` is the daily working branch, `main` is production
  (pushes to `main` deploy automatically via the Vercel GitHub app).
- Commit style: conventional commits (`type(scope): message`), enforced by
  commitlint; Biome formats/lints via lint-staged pre-commit hook.
