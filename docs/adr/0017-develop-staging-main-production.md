# `develop` is staging, `main` is production

Amends [ADR 0014](0014-deployment-migrations-backups.md) and [ADR 0015](0015-architecture-enforcement.md), which had one long-lived branch and no staging. The owner wants changes to run on a deployed staging site before they reach production.

- **`develop`**: the default branch. Every change branches from it and returns to it by PR. Merging deploys to staging.
- **`main`**: what runs in production. It changes only by a release PR from `develop`. Merging deploys to production.
- **Pipeline**: the same for both, in the order ADR 0014 gives: checks, migrations, API, web app. Vercel's automatic deployments stay off.
- **Separation**: staging never uses production's database or secrets.
- **Merging**: PRs to `develop` are squashed, as before. Release PRs use a merge commit, because squashing would give the branches different histories and cause conflicts in later releases.
- **Migrations**: a migration is never edited once it is on `develop`, because staging has already run it.
- **Rulesets**: both branches accept changes only by PR with every required check passing, and block force pushes and deletion. Nobody can bypass them. Only `develop` requires an up-to-date branch. `main` cannot, because each release leaves a merge commit on `main` that `develop` never gets.

## Considered Options

- **Only `main`, as in ADR 0014**: less work for a solo developer, but the first deployed test of every change is in production.

## Consequences

- Finishing a ticket no longer releases it. A release is a separate, deliberate PR.
- Issues written before this ADR say to open a PR to `main`. Read that as `develop`.
- GitHub runs scheduled workflows from the default branch, so the nightly backup in ADR 0014 will run the version on `develop`. It must still back up production, and an environment limited to `main` would refuse it its secrets. Settle this when backups are built.
- **Open until the deployment pipeline is built**: where staging runs, meaning its Vercel projects, Neon database, domain and Google sign-in redirect address, within the free plans of [ADR 0006](0006-free-hosting-vercel-neon.md).
