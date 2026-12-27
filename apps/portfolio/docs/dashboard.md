# Dashboard setup (Cloudflare D1 + Better Auth)

The portfolio is Cloudflare-only: Worker `xlancer`, D1 database
`xlancer-db`, R2 bucket `xlancer-covers`. There is exactly **one**
dashboard account — the admin. Public sign-up is disabled in Better
Auth, and every dashboard server function additionally requires the
session email to match `ADMIN_EMAIL`.

## Resources

| Piece | Name | Binding |
| --- | --- | --- |
| Worker | `xlancer` | — |
| D1 database | `xlancer-db` | `DB` |
| R2 bucket | `xlancer-covers` | `COVERS` |

Vars in `wrangler.jsonc`: `PUBLIC_SITE_URL=https://xlancer.dev`,
`ADMIN_EMAIL=islamsayedr@gmail.com`.
Secret (never committed): `BETTER_AUTH_SECRET`.

Cover uploads are stored as immutable UUID objects in R2 and served
from `/covers/<uuid>.<ext>` on the site's own origin, so no extra DNS
or public bucket domain is needed.

## First production deploy checklist

1. Apply migrations to the remote D1 (already done for `0001_init.sql`
   and `0002_seed.sql` when the conversion landed; needed again for
   future migrations):

   ```bash
   npm run db:migrate:remote
   ```

2. Set the auth secret on the Worker:

   ```bash
   npx wrangler secret put BETTER_AUTH_SECRET   # openssl rand -base64 32
   ```

3. Create the admin account. The password comes from your environment
   only; it is hashed with Better Auth's hasher and never printed or
   written to disk. Re-running the command resets the password and
   revokes existing sessions:

   ```bash
   ADMIN_PASSWORD='...' npm run seed:admin -- --remote
   ```

   Optional overrides: `ADMIN_EMAIL`, `ADMIN_NAME`.

4. Deploy (Workers Builds from GitHub, or `npm run deploy` manually),
   then sign in at `https://xlancer.dev/login`.

Until steps 2–3 are done and the new code is deployed, production
keeps serving the previous build; the D1/R2 resources existing does
not change the live site.

## Local development

```bash
cp .dev.vars.example .dev.vars   # set BETTER_AUTH_SECRET (any local value)
npm run db:migrate:local
ADMIN_PASSWORD='choose-a-local-password' npm run seed:admin
npm run dev
```

Local D1/R2 state lives under `.wrangler/state` (gitignored).
Localhost is always allowed, even though `PUBLIC_SITE_URL` points at
production.

## Schema

`migrations/0001_init.sql` creates the Better Auth tables
(`user`, `session`, `account`, `verification`) and the content tables
(`work_projects`, `testimonials`, `about_profile`, `about_skills`,
`about_work_history`, `subscribers`). `migrations/0002_seed.sql` seeds
the existing public content (5 projects, 3 testimonials, about brief,
20 skills, 6 history entries) and is idempotent.

Conventions: app timestamps are ISO-8601 text (dashboard
optimistic-concurrency versions), array fields (`tags`, `skills`) are
JSON text, booleans are 0/1, project/testimonial/skill/history ids are
UUID text, `subscribers.id` is an integer. Legacy project slugs
(`couponz-souq`, …) are kept as read-only redirect aliases; new
projects get UUID URLs only.

Drizzle schema lives in `src/db/schema.ts` and must stay in step with
the SQL migrations.

## Security notes

- Sign-up is disabled (`disableSignUp: true`); the seed script is the
  only way to create/reset the admin.
- Dashboard server functions call `requireAdmin()`, which verifies the
  Better Auth session and the `ADMIN_EMAIL` match on every request.
- Public reads only ever return published rows; the admin session is
  never consulted on public pages.
- Newsletter intake is insert-or-ignore; subscriber emails are only
  readable through the admin dashboard.
- The old Supabase project is untouched by this conversion and can be
  deleted once the Cloudflare stack is live and verified.
