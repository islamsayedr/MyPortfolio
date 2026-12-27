# Islam Sayed Portfolio

TanStack Start portfolio site with React, file-based routes, Tailwind CSS 4, and SSR-ready Vite configuration.

## Run locally

This app is the `apps/portfolio` workspace in the [xlancer monorepo](../../README.md). Use Node.js 22.20.0 (pinned in the root `.node-version`; minimum 22.12.0).

Install dependencies and start the app from the repository root:

```bash
npm install
npm run dev
```

The commands below run from `apps/portfolio` unless stated otherwise. Dependencies and the lockfile are managed at the repository root.

Routes:

- `/` — portfolio home
- `/work` — all portfolio projects
- `/work/$projectid` — project details (for example `/work/couponz-souq`)
- `/reviews` — all client reviews
- `/about` — about and skills
- `/for-designers` — coming soon page

Dashboard routes share the main domain: `/login`, `/dashboard`, `/dashboard/account`, and the single-admin `/dashboard/about` (brief, skills, and work history), `/dashboard/subscribers`, `/dashboard/testimonials` (comments, names, titles, countries, and publication), and `/dashboard/work` (portfolio CRUD, drafts, publishing, and display order). No dashboard subdomain is required. See [Dashboard setup](docs/dashboard.md) for the Cloudflare D1/Better Auth setup and admin seeding.

Build with `npm run build`, check TypeScript with `npm run typecheck`, and preview with `npm run start`.

## Cloudflare deployment (Worker + D1 + R2)

Everything runs on Cloudflare, like the other projects: the `xlancer`
Worker (TanStack Start SSR via the Cloudflare Vite plugin), D1 database
`xlancer-db` (binding `DB`, content + Better Auth tables), and R2 bucket
`xlancer-covers` (binding `COVERS`, work cover uploads served from
`/covers/...` on the site's own origin). There is no Supabase anymore.

Use Node.js **22.20.0**, pinned in the root `.node-version` (minimum 22.12.0).

### Local development

```bash
cp .dev.vars.example .dev.vars   # set BETTER_AUTH_SECRET
npm run db:migrate:local         # create + seed local D1
ADMIN_PASSWORD='choose-a-local-password' npm run seed:admin
npm run dev
```

### Database migrations

SQL migrations live in `migrations/` and are applied with Wrangler
(`npm run db:migrate:local` / `npm run db:migrate:remote`). The seed
migration is idempotent. Production D1 was already migrated and seeded
when this conversion landed; future migrations must be applied to the
remote database before deploying code that needs them.

### Deploy

Workers Builds (GitHub auto-deploy) settings:

- Worker name: `xlancer` (must match `wrangler.jsonc`).
- Root directory: repository root (so npm installs the workspace lockfile).
- Build command: `npm run build --workspace=apps/portfolio`.
- Deploy command: `npm exec --workspace=apps/portfolio -- wrangler deploy`.
- Build variable: `NODE_VERSION=22.20.0`.

Or manually: `npx wrangler login && npm run deploy`.

Before the first production deploy of this stack, set the auth secret and
create the admin account (see [Dashboard setup](docs/dashboard.md)):

```bash
npx wrangler secret put BETTER_AUTH_SECRET
ADMIN_PASSWORD='...' npm run seed:admin -- --remote
```

`PUBLIC_SITE_URL` and `ADMIN_EMAIL` are plain vars in `wrangler.jsonc`.
Do not deploy only `dist/client`; the SSR Worker is required. Vite
generates the deploy configuration in `dist/server/wrangler.json`, and
Wrangler finds it automatically.

### Local verification

```bash
npm run typecheck
npm test
npm run preview         # Build and serve using local Wrangler/Workers runtime
npm run deploy:dry-run  # Build and validate deployment without publishing
```

`npm run dev` also uses the Workers runtime through the Cloudflare Vite plugin. Cloudflare local state and `.dev.vars` secrets are ignored by Git.

## Newsletter subscriptions

The footer saves normalized, unique emails to the `subscribers` table in
D1. Repeated submissions show the same success message without changing
the original subscription. The admin can search, add, edit, and delete
subscriptions at `/dashboard/subscribers`; every dashboard server
function requires the single admin session.

This is subscription collection only, not email delivery or double opt-in. Add abuse protection (for example, CAPTCHA and rate limiting) before promoting the form widely; the public insert endpoint itself is not rate-limited by this code.

## Localization

The header language selector supports `en-US`, `en-UK`, `en-AU`, `ar-EG`, and `ar-KSA`.

- `en-UK` uses the standard `en-GB` HTML/Intl locale; `ar-KSA` uses `ar-SA`.
- A `portfolio_locale` cookie saves explicit choices for one year. Without a saved choice, the app negotiates `Accept-Language`, falling back to `en-US`.
- The root loader resolves the language on the server, so translated content, page metadata, `lang`, and `dir` match on the initial render. Switching languages reloads the current page and keeps its URL.
- English variants initially share English copy; Arabic variants share Modern Standard Arabic copy. Regional dates and numbers use `Intl`, with Gregorian dates for the career timeline.
- Arabic uses local Noto Sans Arabic fonts and RTL layouts, including mirrored timeline controls and carousel keyboard navigation. Brand/project names are preserved.
- Catalogs and regional overrides live in `src/localization/messages.ts`; English source text is the fallback for missing keys.
- Locale-dependent responses use private/no-store caching so one visitor's language is not cached for another.
- Dashboard authentication and administration use the same locale provider and translated UI.

## Styling

- Tailwind CSS is integrated through `@tailwindcss/vite`.
- Components use Tailwind utility classes; shared utility strings live in `src/ui.ts`.
- `src/styles.css` contains only the Tailwind import, local font declarations, and theme/animation tokens.
- Public images, icons, and fonts live in `public/`.
- The old standalone HTML pages, CSS stylesheets, and JavaScript have been replaced by the app in `src/`.
