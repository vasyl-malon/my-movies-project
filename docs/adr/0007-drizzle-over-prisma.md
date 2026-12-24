# Drizzle instead of Prisma

We use Drizzle 0.45 for Postgres access. Its tables are ordinary TypeScript files that live inside the module that owns them, so dependency-cruiser can check who uses which table. Prisma has the friendlier schema and migration tools, but its single client gives every module access to every table.

At the time of the decision (December 2026), Prisma 8 had just been released and Better Auth supported Prisma only up to 7.

## Connecting to Neon

| Used by | Connection | Variable |
| --- | --- | --- |
| The API on Vercel | Pooled (`-pooler` in the host name) | `DATABASE_URL` |
| Migrations and backups in GitHub Actions | Direct | `DATABASE_URL_DIRECT` |

The API uses the standard `pg` driver through `drizzle-orm/node-postgres`, with one small pool per instance passed to `attachDatabasePool` from `@vercel/functions`, which closes idle connections before Vercel suspends the instance. Neon recommends this for Vercel's current functions (checked December 2026). Local development and tests use the same driver with ordinary Postgres.

Neon's own HTTP and WebSocket driver suits platforms that cannot keep connections open. It would also make tests use a different driver from production.

## Consequences

- Use the query builder with explicit joins. Do not use Drizzle's relational query API, because it changes in 1.0.
- Migrations are generated as SQL, reviewed and committed. `drizzle-kit push` is for local databases only.
- The pooled connection can switch database sessions between transactions. Do not use `SET`, `LISTEN`, session-level advisory locks or temporary tables that outlive a transaction. Transactions themselves work normally.
- Allow at least 10 seconds to connect, because Neon may be waking up.
- The direct connection string never goes to Vercel.
- **R0 check**: choose the pool size, and measure the first query after idle with `pg`. If connecting is the slow part, compare it with Neon's driver.
