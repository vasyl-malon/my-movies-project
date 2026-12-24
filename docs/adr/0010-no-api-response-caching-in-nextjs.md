# No caching of API responses in Next.js

Next.js does not cache anything it gets from the API, even though it offers several ways to. One user's response in a shared cache would show their notes to someone else, and that mistake is easy to make and hard to notice. Title snapshots and searches are already stored in Postgres, so the gain would be small.

## Consequences

- ESLint blocks Next.js caching functions.
- Adding any cache, even for title pages, requires a new ADR.
