# My Movies: architecture

Read this before designing anything. It says where things go. The [ADRs](adr/) say why, and [ADR 0015](adr/0015-architecture-enforcement.md) lists every enforced rule. Deviating from either requires a new ADR.

## Overview

```
Browser → Next.js (apps/web) → NestJS (apps/api) → Postgres (Neon)
                                                 → OMDb
```

- The browser talks only to Next.js ([0005](adr/0005-browser-talks-only-to-nextjs.md)).
- The API holds all business logic and is the privacy boundary ([0004](adr/0004-separate-web-and-api-apps.md)). It checks the session and ownership on every request.
- Both apps run on Vercel's free plan ([0006](adr/0006-free-hosting-vercel-neon.md)). API instances share no memory, so shared state goes in Postgres.

## Packages

| Path | Name | Contents | Public entry points |
| --- | --- | --- | --- |
| `apps/web` | `@my-movies/web` | Next.js, App Router | none |
| `apps/api` | `@my-movies/api` | NestJS | none |
| `packages/contracts` | `@my-movies/contracts` | Generated API client and types ([0011](adr/0011-contract-generated-from-nestjs.md)) | `.` |
| `packages/tooling` | `@my-movies/tooling` | Shared TypeScript and ESLint setup, and the dependency-cruiser rules | `./tsconfig/*`, `./eslint` |

`web` depends on `contracts`, and both apps use `tooling`. Apps never import each other.

Tools: pnpm workspaces, Turborepo, Node 24 and TypeScript 6.0. Stay on 6.0 until typescript-eslint and the Nest CLI support 7.

## API: `apps/api/src`

```
modules/<module>/
  index.ts                  the only file other modules may import
  <module>.module.ts
  <module>.controller.ts    HTTP only: calls the service, returns DTOs
  <module>.service.ts       use cases
  <module>.repository.ts    queries
  <module>.tables.ts        Drizzle tables
  dto/                      requests and responses, as Zod schemas
  domain/                   pure rules, only where they exist
shared/                     database, middleware, filters, interceptors, pipes, logging, dto, testing
config/                     environment
app.module.ts
configure-app.ts            middleware and other app-wide setup, shared by main.ts and the tests
main.ts
```

The modules are `accounts`, `catalog`, `library`, `profiles` (R2) and `stats` (R3). [ADR 0008](adr/0008-api-modules-and-table-ownership.md) says which may depend on which, and who owns each table.

Endpoints require a session unless marked `@Public()`. Every endpoint that returns a body declares its response schema, which removes any other field ([0011](adr/0011-contract-generated-from-nestjs.md)).

## Web: `apps/web/src`

```
app/                        routes only: load data, compose features
features/<feature>/
  index.ts                  the only file other features and app/ may import
  components/
  actions/                  Server Actions
  hooks/                    only if needed
components/ui/              Button, Input, Select
components/layout/          Header, Footer with the OMDb link
components/common/          Modal, Tooltip
data-access/                'server-only', the only user of the API client
hooks/  utils/              generic helpers
config/                     environment
```

The features are `search`, `entries`, `library`, `titles`, `account` and `profile`. Use Server Components by default. The server holds the data and the URL holds filters and sorting, so there is no client state library.

## Where things go

| You are adding | Put it in |
| --- | --- |
| A rule about entries, such as when a rating is hidden | `apps/api`, `library/domain/` |
| A database query | That module's `*.repository.ts` |
| A call to OMDb | `catalog`, behind `TitleProvider` |
| The session guard or `@CurrentUser()` | `accounts`, exported from its `index.ts` |
| Data for a page | `data-access/`, called from a Server Component |
| A change made by the user | A Server Action in the feature, calling `data-access/` |
| Something the browser must fetch while typing | A route handler, if [ADR 0005](adr/0005-browser-talks-only-to-nextjs.md) allows it |
| An environment variable | The app's `config/`, which checks everything with Zod at startup |

**General folders.** Code goes in the API's `shared/`, or the web app's `components/`, `hooks/` or `utils/`, only if it contains no [glossary](../GLOSSARY.md) term **and** is used in at least two places or is app-wide setup. Otherwise it stays in its module or feature.

**Pages that can return 404.** Check that the data exists before anything streams. The profile page must have no `loading.tsx` in its folder or any folder above it, or a private profile returns status 200 (D-8).

## Reference modules

Copy these patterns once they are built in R1a:

- **`library`**: the full module layout, with `domain/` rules and separate owner and public DTOs.
- **`catalog`**: an outside service behind an interface, with quota, cache and failures ([0012](adr/0012-partial-and-full-snapshots.md), [0013](adr/0013-omdb-quota-cache-and-failures.md), [0016](adr/0016-lookup-limit-and-stored-not-found.md)).
- **`features/entries`** in the web app: components, Server Actions and `data-access/` working together.

## Testing

| Level | Tools | Covers |
| --- | --- | --- |
| Unit | Vitest, next to the code as `*.spec.ts` | `domain/` rules and helpers |
| API | Vitest, supertest, real Postgres in Testcontainers | Endpoints and [invariants](adr/0015-architecture-enforcement.md#invariant-tests) |
| End to end | Playwright | Search, add and rate; OMDb unavailable; private profile 404 (R2) |

- Do not mock repositories. Test them against Postgres.
- Tests about the API contract read the committed `openapi.json`.
- Tests never call the real OMDb. They use a small fake server.
- End-to-end tests sign in by writing a session to the test database. The app has no test login.

All levels run in CI and must pass before merging. PRs go to `develop`, which deploys to staging. A release PR from `develop` to `main` deploys to production ([0014](adr/0014-deployment-migrations-backups.md), [0017](adr/0017-develop-staging-main-production.md)).

## R0 checks

Prove these before building features on them, in this order.

| Check | If it fails |
| --- | --- |
| **Top risk:** Google sign-in through the Next.js proxy ([0009](adr/0009-better-auth-in-nestjs.md)) | Send `/api/auth` straight to an API subdomain |
| First load on a phone after idle, 3 seconds at most ([0006](adr/0006-free-hosting-vercel-neon.md), [0007](adr/0007-drizzle-over-prisma.md)) | Reopen the hosting decision |
| Dependency injection in Vercel's build of the API ([0011](adr/0011-contract-generated-from-nestjs.md)) | Deploy the output of `nest build` |
| `openapi.json` generated in the real workspace, without a database or secrets ([0011](adr/0011-contract-generated-from-nestjs.md)) | Generate it from a running app with a test database |
| OMDb search results, quota reset and limit error ([0013](adr/0013-omdb-quota-cache-and-failures.md), [product.md](product.md#open-items)) | Adjust D-19 or the quota rules |

Backups come later, at the end of R1a. The month of real use does not start until a backup has been restored with the offline key and an alert has arrived for a missing one ([0014](adr/0014-deployment-migrations-backups.md)).

Before the repo becomes public, complete [the checklist](going-public.md).

## All decisions

- [0001](adr/0001-entry-per-user-and-title.md) One entry per user and title
- [0002](adr/0002-notes-never-leave-their-owner.md) Notes never leave their owner
- [0003](adr/0003-store-omdb-title-data.md) Store OMDb title data
- [0004](adr/0004-separate-web-and-api-apps.md) Separate Next.js and NestJS apps
- [0005](adr/0005-browser-talks-only-to-nextjs.md) The browser talks only to Next.js
- [0006](adr/0006-free-hosting-vercel-neon.md) Free hosting on Vercel and Neon
- [0007](adr/0007-drizzle-over-prisma.md) Drizzle instead of Prisma
- [0008](adr/0008-api-modules-and-table-ownership.md) API modules and table ownership
- [0009](adr/0009-better-auth-in-nestjs.md) Better Auth in NestJS
- [0010](adr/0010-no-api-response-caching-in-nextjs.md) No API response caching in Next.js
- [0011](adr/0011-contract-generated-from-nestjs.md) Contract generated from NestJS code, with Zod schemas
- [0012](adr/0012-partial-and-full-snapshots.md) Partial and full snapshots
- [0013](adr/0013-omdb-quota-cache-and-failures.md) OMDb quota, cache and failures
- [0014](adr/0014-deployment-migrations-backups.md) Deployment, migrations and backups
- [0015](adr/0015-architecture-enforcement.md) Architecture enforcement
- [0016](adr/0016-lookup-limit-and-stored-not-found.md) Lookup Limit and stored `not_found` results
- [0017](adr/0017-develop-staging-main-production.md) `develop` is staging, `main` is production
