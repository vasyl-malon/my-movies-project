# Separate Next.js and NestJS apps in one monorepo

The web app (Next.js) and the API (NestJS) are separate apps in one pnpm workspace, and all business logic lives in the API. For a solo developer this costs more than a single Next.js app: a generated contract, session forwarding and a second deployment. We accept that cost for a hard privacy boundary around notes and private profiles, a backend a native app could use later, and portfolio value.

Turborepo is used only to run tasks in the right order: API spec, then generated client, then web type checking.

## Considered Options

- **One Next.js app with a domain package**: less work to build and run, but the privacy boundary would be a convention inside one app.

## Consequences

- Next.js decides nothing about permissions or entry rules. It displays what the API returns.
- The two apps share code only through packages, never by importing each other.
