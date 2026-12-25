# My Movies

A website where a person keeps a private library of the movies and series they have watched or want to watch.

## Run it locally

You need Node 24 and [pnpm](https://pnpm.io/installation).

```sh
pnpm install
pnpm dev
```

The web app is at <http://localhost:3000>.

## Checks

CI runs these on every pull request.

| Command | What it checks |
| --- | --- |
| `pnpm lint` | ESLint, and the import rules with dependency-cruiser |
| `pnpm typecheck` | Types, and that each package imports only what it lists |
| `pnpm unit` | Unit tests |
| `pnpm build` | Production build |

## Documentation

Start with [the architecture](docs/architecture.md). [ADR 0015](docs/adr/0015-architecture-enforcement.md) lists the enforced rules. Each import and lint rule has an example that breaks it in `packages/tooling/fixtures/`, and a test that checks it is reported.
