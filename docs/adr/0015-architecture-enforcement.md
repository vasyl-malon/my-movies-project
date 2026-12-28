# Architecture enforcement

_Amended by [ADR 0017](0017-develop-staging-main-production.md): `develop` gets a ruleset too, release PRs to `main` use a merge commit, and `guard` protects migrations already on `develop`._

Much of this code will be written by AI agents, and written rules alone drift. So every architecture rule has a mechanism that fails when it is broken, and changing a mechanism requires an ADR.

## Package boundaries

- **pnpm workspaces**: a package can import only what its own `package.json` lists. Apps never list each other.
- **Package `exports`**: `@my-movies/web` and `@my-movies/api` export nothing. `@my-movies/contracts` exports only `.`. `@my-movies/tooling` exports only `./tsconfig/*` and `./eslint`.

## dependency-cruiser rules

**API**

1. Modules import each other only through `index.ts`, only as the table in [ADR 0008](0008-api-modules-and-table-ownership.md) allows, and without cycles.
2. Two exceptions: `*.tables.ts` may import other modules' tables for foreign keys, and `library.repository.ts` may import `catalog.tables.ts` for read joins.
3. `domain/` imports only from its own `domain/`. No NestJS and no Drizzle.
4. Only `*.repository.ts`, `*.tables.ts`, `shared/database/` and the auth setup file in `accounts` import Drizzle.
5. Controllers import services and DTOs, never repositories or tables.
6. Only `catalog.module.ts` imports `omdb.provider.ts`. Everything else uses `TitleProvider`.
7. Only `accounts` imports Better Auth.
8. `shared/` and `config/` never import from `modules/`.

**Web**

1. Features are imported only through `index.ts`, without cycles.
2. Only `data-access/` imports `@my-movies/contracts`.
3. Feature `components/` and `hooks/` import only types from `data-access/`. Pages, route handlers and feature `actions/` may import its functions.
4. `components/`, `hooks/` and `utils/` never import from `features/`, `data-access/` or `app/`.

**Repo**

1. Apps never import each other, and packages never import from apps.

## ESLint restrictions

- `process.env` is read only in each app's `config/`.
- In the web app, `fetch` is used only in `data-access/`, and Next.js caching functions are not used.
- The API logs only through its logger, never `console`.
- Every `eslint-disable` needs a written reason.

## `server-only`

Every file in the web app's `data-access/` imports `server-only`, so the build fails if one reaches the browser.

## Invariant tests

These are mandatory API tests in `apps/api/test/invariants/`, named after the decision they protect. Each arrives with the release that builds the feature.

| Invariant | What is tested |
| --- | --- |
| D-6 | No response to anyone but the owner contains a note or a sign of one. No response schema of a public endpoint has a `note` field, checked in the committed `openapi.json`. Notes never appear in logs. |
| D-8 | Private and nonexistent profiles give identical status, body and headers. |
| D-13 | Guest requests never call OMDb. |
| D-14 | No OMDb call for a title with a fresh full snapshot, or for a cached search. |
| D-17, D-24 | Hidden details never appear on public profiles or in stats. Watch dates and notes never appear on public profiles. |
| D-22 | After an account is deleted, no table contains that user's ID. |
| Ownership | One user cannot read or change another's entries. |
| Response schemas | Every endpoint that returns a body declares a response schema, because one without it is not filtered ([ADR 0011](0011-contract-generated-from-nestjs.md)). |
| Public endpoints | Endpoints marked `@Public()` match a short approved list. |

D-8 also has a Playwright test for the real page. Next.js returns status 200 with the 404 page if streaming has already started, which no API test can see.

## Contract drift check

CI generates `openapi.json` and the client types again, and fails if they differ from the committed files.

## CI required checks and the `main` ruleset

- **Required checks**: `lint` (ESLint and dependency-cruiser), `typecheck`, `unit`, `api` (including invariants), `contract`, `build`, `e2e` and `guard`.
- **Ruleset**: changes reach `main` only by PR, with every check passing on an up-to-date branch, and by squash merge. Force pushes and deletion are blocked. Nobody can bypass it, including the owner. It requires no approvals, because a solo developer cannot approve their own PR.

GitHub's free plan offers rulesets only for public repos, so this is turned on in R0 once the repo is public. Complete [the checklist](../going-public.md) first.

## The `guard` check

It fails a PR that:

- changes a protected file without adding or changing an ADR
- deletes an invariant test without adding or changing an ADR
- edits a migration that is already on `main`
- adds a route handler that is not on the approved list in [ADR 0005](0005-browser-talks-only-to-nextjs.md)

## Claude deny rules

`.claude/settings.json` stops Claude from editing the protected files:

- dependency-cruiser and ESLint configs, and `packages/tooling/`
- `.github/workflows/`
- `.claude/settings.json` itself

It also blocks edits to the generated files in `packages/contracts/`. The drift check covers those, so `guard` does not ask for an ADR.

It also blocks reading `.env` files in every folder, not only the repo root.

## Consequences

- Deny rules cover Claude's file tools and common shell commands, but a script can get around them. They prevent accidents. `guard` and the ruleset are what actually hold.
- Deny rules are added last in R0, or they would block the tickets that create these files. After that, the owner edits protected files by hand.
