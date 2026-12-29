# My Movies

A website where a person keeps a private library of the movies and series they have watched or want to watch.

## Run it locally

You need Node 24 and [pnpm](https://pnpm.io/installation).

```sh
pnpm install
cp apps/api/.env.example apps/api/.env
```

Fill in `apps/api/.env`, which describes each variable. Then start both apps:

```sh
pnpm dev
```

The web app is at <http://localhost:3000> and the API at <http://localhost:3001>. The API refuses every request without the secret from its `.env`, so opening it in a browser returns 403. To call it yourself, send the secret in the `X-Api-Secret` header.

## Checks

CI runs these on every pull request.

| Command | What it checks |
| --- | --- |
| `pnpm lint` | ESLint, and the import rules with dependency-cruiser |
| `pnpm typecheck` | Types, and that each package imports only what it lists |
| `pnpm unit` | Unit tests |
| `pnpm api` | API tests over HTTP |
| `pnpm build` | Production build |

## Branches

Branch from `develop` and open pull requests to it. `develop` is for staging and `main` is for production, which is released by a pull request from `develop` to `main`. Neither deploys anywhere yet.

## Documentation

Start with [the architecture](docs/architecture.md). [ADR 0015](docs/adr/0015-architecture-enforcement.md) lists the enforced rules. Each import and lint rule has an example that breaks it in `packages/tooling/fixtures/`, and a test that checks it is reported.
