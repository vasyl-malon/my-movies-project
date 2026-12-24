# API contract generated from NestJS code, with Zod schemas

Every API request and response is described by a Zod schema, which NestJS 12 accepts directly. The same schema validates requests, removes undeclared fields from responses, provides the TypeScript type and, through `@nestjs/swagger`, produces `openapi.json`. From that file, `openapi-typescript` generates types that `openapi-fetch` uses as a small typed client in `packages/contracts`. The generated files are committed and never edited by hand. CI generates them again and fails on any difference.

## How it is built

- The API is an ES module package, the default for new NestJS 12 projects, built with `nest build`.
- `StandardSchemaValidationPipe` and `StandardSchemaSerializerInterceptor` are registered for the whole app.
- Requests use `@Body({ schema })`. Responses need the schema in two places: `@SerializeOptions({ schema })` filters the response, and `@ApiOkResponse({ standardSchema })` documents it. One decorator of ours sets both, and endpoints use only that.
- Schemas have a name, set with `.meta({ id })`, so they appear under that name in `openapi.json`.
- A small script in the built output starts the app in NestJS preview mode, which creates no providers, and writes `openapi.json`. It needs no database and no secrets.
- Vitest compiles through `unplugin-swc`, as the NestJS docs recommend, so dependency injection by type works in tests.

We tested this in December 2026 in a throwaway project with NestJS 12.7, `@nestjs/swagger` 12.2, Zod 4.6, TypeScript 6.0 and Vitest 5.1. Bad input was refused, a `note` added by mistake was removed from a public response, and `openapi.json` was the same inside and outside Vitest.

**R0 checks**, not covered by that test:

- It works in the real workspace with Turborepo, pnpm and Node 24. The test used npm and Node 22.
- Preview mode still works once Better Auth and the config module are in the app.
- Dependency injection works in Vercel's own build of the API, which may not use `nest build`.

## Considered Options

- **`class-validator` classes with the `@nestjs/swagger` compiler plugin**: the established NestJS approach, and it worked in the same test. But the plugin does not run inside Vitest, where the schemas came out empty, and responses are not filtered without more setup.
- **Shared handwritten types**: nothing would guarantee that they match the API.

## Consequences

- Owner and public responses use separate schemas, such as `OwnEntry` and `PublicEntry`. Never use one schema with optional private fields.
- **An endpoint without a response schema is not filtered.** In the test it returned the note, and `openapi.json` did not show it. So an invariant test requires a response schema on every endpoint that returns a body.
- Filtering is a second lock. Services still must not pass private data to public endpoints.
- The committed files make API changes visible in every PR.
