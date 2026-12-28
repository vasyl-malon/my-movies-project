# Deployment, migrations and backups

_Amended by [ADR 0017](0017-develop-staging-main-production.md): `develop` is a long-lived branch that deploys to staging._

Merging to `main` deploys to production through one GitHub Actions pipeline: checks, then migrations, then the API, then the web app. A failed step stops the rest. Vercel's automatic deployments are off, including previews, so nothing outside this pipeline can touch production data. There is no staging and no long-lived `develop` branch, because a solo developer would only merge everything twice.

## Backups

Backups are built at the end of R1a, before the month of real use begins.

Neon's free plan can restore only the last 6 hours, which is the only protection until then. So a nightly GitHub Actions job makes our own copy: `pg_dump` over the direct connection, encrypted with [age](https://github.com/FiloSottile/age), uploaded to a private Cloudflare R2 bucket.

- **Storage**: Cloudflare R2 includes 10 GB a month for free and does not charge for downloads. Our dumps should be a few megabytes. It requires adding a subscription to the Cloudflare account, and use above the free amount is billed.
- **Retention**: a bucket lock stops anyone from deleting or overwriting a backup for 30 days, and a lifecycle rule then deletes it. This matters because the upload token could otherwise delete backups too.
- **Upload token**: can read and write objects in this one bucket only. It is a GitHub Actions secret.
- **Encryption key**: age uses a key pair. The public key is in the workflow and can only encrypt. The private key is in the owner's password manager, with a second copy offline. It is never in GitHub, Vercel or Cloudflare, so a leak at any of them exposes no notes.

## Considered Options

- **GitHub Actions artifacts**: no extra account, but the repo will be public, so others could download them.
- **A second private GitHub repo**: free, but one stolen GitHub login would reach both the code and the backups, and old dumps would stay in its history.
- **Backblaze B2**: a reasonable replacement if Cloudflare R2 stops being free. Not compared in detail.

## Consequences

- Losing both copies of the private key makes every backup useless.
- Deleted accounts stay in encrypted backups for up to 30 days. After restoring a backup, accounts deleted since then must be deleted again.
- GitHub can skip scheduled jobs, and turns them off in public repos after 60 days without activity. Something outside GitHub must alert the owner when no backup has arrived for 48 hours. Choose a free service for this when backups are built.
- For a short time the new database runs with the old API, and the new API with the old web app. Each change must work with the previous version, so removing a column or field takes two releases.
- A merged migration is never edited. Fix it with a new one.
- One full restore, using the offline copy of the key, is tested before the R1a month of real use begins.
- `pg_dump` must be at least the same major version as the database.
