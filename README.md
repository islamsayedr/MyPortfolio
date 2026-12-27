# xlancer

An npm-workspaces monorepo for apps and shared packages.

## Structure

```text
apps/
  portfolio/    # TanStack Start portfolio and dashboard
packages/       # Future shared packages
```

The portfolio's source, assets, tests, local secrets, database migrations, and Cloudflare configuration stay together in `apps/portfolio`. See the [portfolio README](apps/portfolio/README.md) for app details.

## Getting started

Use Node.js **22.20.0** (pinned in `.node-version`; minimum 22.12.0).

From the repository root:

```bash
npm install
npm run dev
```

Use `npm ci` for reproducible installs in CI. There is one root `package-lock.json`; do not create lockfiles inside workspaces.

## Commands

| Command | Action |
| --- | --- |
| `npm run dev` | Start the portfolio development server |
| `npm run build` | Build all workspaces that provide a build script |
| `npm run typecheck` | Type-check all workspaces that provide a typecheck script |
| `npm test` | Test all workspaces that provide a test script |
| `npm start` | Preview the portfolio Vite build |
| `npm run preview` | Build and preview the portfolio with local Wrangler |
| `npm run deploy` | Build and deploy the portfolio Worker |
| `npm run deploy:dry-run` | Validate the portfolio deployment without publishing |
| `npm run cf-typegen` | Generate the portfolio Worker binding types |

Target an individual workspace with `npm run <script> --workspace=apps/portfolio`. Add dependencies with `npm install <dependency> --workspace=apps/portfolio`.

## Adding apps or packages

Create `apps/<name>/package.json` or `packages/<name>/package.json` with a unique package name, then run `npm install` at the root. Both directories are already included in the workspace configuration. No task runner or shared framework configuration is required; each workspace owns its scripts and tooling.

## Cloudflare Workers Builds

Keep the build root at the **repository root** so npm installs the workspace lockfile. Use:

- Worker name: `xlancer` (must match `apps/portfolio/wrangler.jsonc`)
- Build command: `npm run build --workspace=apps/portfolio`
- Deploy command: `npm exec --workspace=apps/portfolio -- wrangler deploy`
- Environment variable: `NODE_VERSION=22.20.0`

The workspace command runs Wrangler inside `apps/portfolio`, where it finds the app configuration and generated deployment output. Local `.dev.vars` secrets belong in `apps/portfolio/.dev.vars`.
