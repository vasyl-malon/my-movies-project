# Store OMDb title data and call OMDb only from the backend

OMDb's free key allows 1,000 requests a day for the whole site, so only the backend calls it, and title data is stored after the first fetch. This keeps the key secret, and lets libraries keep working when OMDb is down or the quota is used up.

OMDb labels its content CC BY-NC 4.0. Its terms restrict copying and archiving and do not mention caching (checked December 2026). We store title data as an accepted risk, and can remove it without losing entries if OMDb objects.

## Considered Options

- **Fetch live every time**: libraries would use up the quota and break whenever OMDb is unavailable.
- **Use a different catalog**: not pursued. It remains the fallback if OMDb objects.

## Consequences

- Stored data can go out of date. [ADR 0012](0012-partial-and-full-snapshots.md) sets how it is refreshed and removed.
- [ADR 0013](0013-omdb-quota-cache-and-failures.md) sets how the daily quota is shared.
