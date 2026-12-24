# Lookup Limit and stored `not_found` results

Extends [ADR 0013](0013-omdb-quota-cache-and-failures.md). Opening a title we do not have costs an OMDb request, and nothing there stops one user from using up everyone's Provider Quota by opening many IMDb IDs, or the same unknown one again and again.

- **Stored `not_found` results**: when OMDb does not have an ID, or it is not a movie or series, we remember that for 7 days, the same as the search cache. Until then nobody's request for that ID reaches OMDb, and everyone gets a 404, including guests. After that, the next user to open it causes a new request.
- **Lookup Limit**: each user can cause 100 OMDb requests for unstored titles per UTC day, the same number as the Search Limit but counted separately. At the limit, stored titles still open, and the user is told when they can look up new ones again.
- **What counts**: only requests actually sent to OMDb. Stored titles, stored `not_found` results, and requests refused by the quota or the one-minute pause do not. The check and the count are one atomic step in Postgres, so parallel requests cannot pass the limit.
- **Never stored as `not_found`**: `unavailable` and `quota_exhausted`. They say nothing about whether the title exists.

`catalog` owns the `not_found` results and the lookup counts. A `not_found` result is kept apart from title snapshots, so a snapshot row always means a real title.

## Considered Options

- **Only the Provider Quota**: simpler, but one user or script could block new titles for everyone until the next day.
- **One limit shared with searches**: a long evening of searching would stop the user from opening a link to a title we do not have.

## Consequences

- A title that OMDb adds after we asked can stay a 404 on our site for up to 7 days.
- Ten users at their limit can still use up the Provider Quota. That is accepted for a site of this size.
- **Open until R1a**: whether a request that completes a partial snapshot ([ADR 0012](0012-partial-and-full-snapshots.md)) counts towards the Lookup Limit. R0 writes only full snapshots, so it does not arise yet.
- The lookup count is user data, so its rows are deleted with the user ([ADR 0008](0008-api-modules-and-table-ownership.md)).
