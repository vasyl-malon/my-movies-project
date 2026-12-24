# The browser talks only to Next.js

The browser never calls the API directly. Next.js calls it from the server and forwards the session cookie. This keeps cookies first-party, needs no CORS, and leaves one public surface to protect.

| Need | How |
| --- | --- |
| Page data | Server Components, through `data-access/` |
| Changes to entries, profile and account | Server Actions, through `data-access/` |
| Search as you type | Route handler `api/search` |
| Instant library matches (R1b) | Route handler `api/library-matches` |
| Sign-in requests | Route handler `api/auth/[...all]`, passed on to the API |

Interactive reads use route handlers because Next.js runs a client's Server Actions one at a time, which is too slow for typing.

The API has a public address on our hosting ([ADR 0006](0006-free-hosting-vercel-neon.md)), so Next.js sends a secret header with every call and the API rejects requests without it.

## Passing sign-in through Next.js

This is the riskiest part of the design, so R0 builds it first. [ADR 0009](0009-better-auth-in-nestjs.md) has the matching Better Auth settings. The `api/auth/[...all]` handler must:

- pass on the method, path, query, body and the `Cookie`, `Origin`, `Content-Type`, `User-Agent` and `Sec-Fetch-*` headers, because Better Auth uses them to block forged requests
- **not follow redirects**, but return them to the browser. Otherwise the server, not the browser, would follow the redirect after Google's callback
- return **every** `Set-Cookie` header separately. The callback can send several, and merging them breaks sign-in
- drop `Content-Encoding` and `Content-Length`, because `fetch` has already decompressed the body
- send the visitor's address in our own header, replacing any value the browser sent. The API sees only Next.js's address

## Considered Options

- **Browser calls both apps**: saves a network hop, but needs CORS and cookies shared across subdomains.

## Consequences

- The secret header is only a second lock. The API still checks the session and ownership on every request, and never assumes Next.js did.
- The three route handlers above are an approved list. Adding one means changing that list, with a reason in the PR.
- Search status badges (D-31) need a second API call to `library`, merged with the search results in `data-access/`.
