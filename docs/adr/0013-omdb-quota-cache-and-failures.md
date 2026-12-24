# OMDb quota, search cache and failure handling

One evening of searching must not leave everyone without title details. We count OMDb requests in Postgres per UTC day and stop the least important work first.

| Requests used today | What stops |
| --- | --- |
| 700 | Background refreshes |
| 850 | New searches |
| 1,000 | Title details |

- **Search limit**: 100 uncached searches per user per day (D-20). A search starts on Enter, or after 3 characters and a 500 ms pause.
- **Search cache**: results are kept in Postgres for 7 days by normalized query and page, including "nothing found". Cached searches use neither the quota nor the user's limit.
- **Failures**: `TitleProvider` reports only `not_found`, `quota_exhausted` or `unavailable`. Requests time out after 5 seconds, and five failures in a row pause requests for one minute. This state is kept in Postgres because API instances do not share memory.
- **OMDb's own quota error** overrides our count and stops requests until the next reset.

[ADR 0016](0016-lookup-limit-and-stored-not-found.md) extends this with a daily limit on unstored titles per user, and stores `not_found` results for 7 days.

## Considered Options

- **Redis for the cache and counters**: another service to run, for a load Postgres handles easily.

## Consequences

- When OMDb is unavailable, search returns a normal response that says where the results came from and why, not a server error.
- OMDb does not document when its quota resets or exactly how it reports the limit. R0 checks both, and the UTC day may need adjusting.
