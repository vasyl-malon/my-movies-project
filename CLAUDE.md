## Agent skills

### Issue tracker

Issues are tracked in GitHub Issues for `vasyl-malon/my-movies-project`, using the `gh` CLI. See `docs/agents/issue-tracker.md`.

### Triage labels

The five default triage labels, each named after its role. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: one `GLOSSARY.md` and `docs/adr/` at the repo root. See `docs/agents/domain.md`.

## Branches

Branch from `develop` and open PRs to `develop` (staging), even when an issue says `main`. `main` is production: it changes only by a release PR from `develop`, and only when the user asks for a release. See `docs/adr/0017-develop-staging-main-production.md`.

## Architecture

Read `docs/architecture.md` and relevant ADRs before any design; deviations only via a new ADR.
