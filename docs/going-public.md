# Before making the repo public

Do this once in R0, before the `main` and `develop` rulesets are turned on. Publishing cannot be undone: assume anything visible for a minute has been copied.

## Secrets

- [ ] Fetch every branch and tag, then scan the full history: `gitleaks git -v --log-opts="--all"`.
- [ ] Scan the working folder too, including untracked files: `gitleaks dir -v .`
- [ ] For every real finding, **replace the secret first**. Then decide whether to clean the history. Removing it from git does not make it safe again.
- [ ] Add a `.gitignore` that covers `.env*` files in every folder, database dumps and `*.age` files.
- [ ] Check that no `.env` file was ever committed: `git log --all --name-only --format= | grep -i '\.env'` prints nothing.

## Everything else that becomes visible

- [ ] Commit author emails: `git log --all --format='%ae' | sort -u`. If one should stay private, switch to GitHub's no-reply address and rewrite the history now, while it is short.
- [ ] Issues, pull requests, their comments, and GitHub Actions logs and artifacts.
- [ ] The OMDb wording in [product.md](product.md) and [ADR 0003](adr/0003-store-omdb-title-data.md).
- [ ] Choose a license. Without one, people can read the code but have no permission to reuse it.

## GitHub Actions

- [ ] Production secrets are in a GitHub environment that only `main` can use.
- [ ] No workflow uses `pull_request_target`, which can give code from a fork access to secrets.
- [ ] Workflows from outside contributors need approval before they run.

## Right after publishing

- [ ] Turn on secret scanning alerts and push protection.
- [ ] Turn on the `main` and `develop` rulesets, then the Claude deny rules ([ADR 0015](adr/0015-architecture-enforcement.md), [ADR 0017](adr/0017-develop-staging-main-production.md)).
