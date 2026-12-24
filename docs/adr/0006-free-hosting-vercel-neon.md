# Free hosting on Vercel and Neon

Hosting must cost nothing apart from the domain. The web app and the API are two Vercel projects built from this repo, and Postgres runs on Neon, all in the same region. Vercel's free plan is for non-commercial use, which matches the product.

## Considered Options

- **Railway, always on**: the simplest setup and no slow starts, but not free. It is the first alternative if this choice fails.
- **Render's free plan for the API**: takes about a minute to wake after 15 idle minutes, which ruins adding a title right after a movie.
- **Google Cloud Run for the API**: a second platform to run, with no clear advantage.

## Consequences

- Both the API and the database sleep when idle. R0 measures the first load after idle on a phone. If it takes more than 3 seconds, this decision is reopened.
- API instances do not share memory and can stop at any time. Anything that must be shared or kept, such as quota counts and failure state, goes in Postgres.
- Connections to Neon follow the rules in [ADR 0007](0007-drizzle-over-prisma.md).
- Work after a response uses Vercel's `waitUntil`, which does not retry. Use it only for work that is safe to lose.
- Neon's free plan can restore only the last 6 hours, so we make our own backups ([ADR 0014](0014-deployment-migrations-backups.md)).
- Runtime logs are kept only briefly, so errors go to Sentry's free plan. Request bodies, cookies and user details are turned off there, so notes never reach it.
