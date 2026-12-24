# Better Auth inside NestJS, with fixed 90-day sessions

Sign-in lives in the API's `accounts` module and uses Better Auth, with sessions stored in Postgres. Its handler is mounted directly, with our own small session guard, because the NestJS wrapper package is maintained by the community. R1a enables Google only. Email and password, with verification and reset, arrive in R2 (D-9), with emails sent through Resend behind an `EmailSender` interface.

Sessions last 90 days and are not extended by use. Server Components cannot set cookies, so an extended session would be renewed in the database while the browser's cookie still expired.

## Settings that make the proxy work

The browser and Google see only the web app's address, although Better Auth runs in the API.

| Setting | Value |
| --- | --- |
| `baseURL` | The web app's origin, such as `https://<domain>`, set explicitly. Never the API's address. |
| `basePath` | `/api/auth`, the same path in both apps |
| Google redirect URI | `https://<domain>/api/auth/callback/google`, plus `http://localhost:3000/api/auth/callback/google` for local work |
| Cookie domain | Not set, so cookies belong to the web app's host only |
| `session.expiresIn` | 90 days |
| `session.disableSessionRefresh` | `true` |
| `session.cookieCache` | Off, or revoked sessions would keep working for a while |
| `advanced.ipAddress.ipAddressHeaders` | Only our own visitor address header |

The Better Auth handler is mounted before NestJS's body parsers, which would otherwise consume the request. It also sits outside NestJS guards, so the secret header check must run before it as middleware.

## Considered Options

- **Passport with our own verification, reset and account linking**: a lot of security-sensitive code to write and maintain.
- **Auth.js in Next.js**: puts identity outside the API, which is the privacy boundary.

## Top R0 risk

No Better Auth guide covers this exact setup, so prove it before building anything on it. On the deployed site, using the real domain:

1. Sign in with Google and land back on the page you started from.
2. The session cookie is on the web app's host with `HttpOnly`, `Secure` and `SameSite=Lax`, and a Server Component sees the user.
3. Signing out removes the cookie and the database session.
4. A sign-in request with a foreign `Origin`, and a direct API request without the secret header, are both refused.
5. Sign-in works on an iPhone in Safari.

If this fails, the fallback is to put the API on a subdomain of the same domain and send only `/api/auth` there directly. That needs a new ADR, because it changes [ADR 0005](0005-browser-talks-only-to-nextjs.md).

## Consequences

- The cookie is `HttpOnly`, `Secure` and `SameSite=Lax`.
- The API looks up the session on every request, so signing out or deleting an account takes effect at once.
- A request without a session is a guest. Every endpoint requires a session unless it is marked `@Public()`.
