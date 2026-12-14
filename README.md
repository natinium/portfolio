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
  globals/           SiteSettings global (profile, hero, skills, socials)
  components/        frontend/ = design-system components ported from the
                     approved single-file design (dock, palette, code blocks,
                     mermaid, canvas telemetry figures, mockups)
  lib/               Payload data loading + view-model mappers
  migrations/        Idempotent Postgres migrations (applied at build)
```

## Local development

```bash
node scripts/local-db.mjs start     # embedded PostgreSQL on :54329
cp .env.example .env                # fill in values (see file)
node --env-file=.env scripts/seed.mjs   # seed profile, projects, posts
npm run dev                         # http://localhost:3000 (admin: /admin)
```

`scripts/payload-cli.sh generate:types` / `generate:importmap` / `migrate`
wraps the Payload CLI so it runs headlessly on modern Node.

## Content management

Everything visible is editable in the admin (`/admin`):

- **Profile & Site** — identity, hero headline, availability, contact band,
  skill groups, social links
- **Projects** — case studies (metrics, mermaid diagrams, code artifacts,
  telemetry figures, optional cover image)
- **Posts** — technical writeups composed from blocks (paragraph, heading,
  code, mermaid, figure, callout, table)
- **Messages** — contact-form inbox (public cannot read; admin marks read)

Media uploads go to the Cloudflare R2 bucket `portfolio-media` via the
S3-compatible API once the `S3_*` environment variables are present.

## Production

- Hosted on Vercel, database on Neon (pooled connection string).
- Build command runs `payload migrate` (idempotent) before `next build`,
  so new collections are created on deploy without touching existing data.
- Branch model: `dev` is the daily working branch, `main` is production
  (pushes to `main` deploy automatically via the Vercel GitHub app).
- Commit style: conventional commits (`type(scope): message`), enforced by
  commitlint; Biome formats/lints via lint-staged pre-commit hook.
