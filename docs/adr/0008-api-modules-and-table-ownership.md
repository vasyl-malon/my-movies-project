# API modules and table ownership

The API has five modules. Each owns its tables, is the only one that writes to them, and is imported by others only through its `index.ts`.

| Module | Owns | May import from |
| --- | --- | --- |
| `accounts` | Users, sessions, account deletion | none |
| `catalog` | Title snapshots, search, OMDb | `accounts` |
| `library` | Entries | `accounts`, `catalog` |
| `stats` (R3) | Nothing stored, calculates stats | `accounts`, `library`, `catalog` |
| `profiles` (R2) | Usernames, visibility, public view | `accounts`, `library`, `stats` |

One read crosses the boundary: `library.repository.ts` may join to the `catalog` tables, because sorting a library by title or filtering by media type needs both. Without it we would load whole libraries into memory or duplicate title data.

`profiles` and `stats` never read the entries table. They call `library` functions that have already removed notes and hidden details.

Modules use the usual flat NestJS layout (controller, service, repository, DTOs) with a separate `domain/` folder only where there are real rules. We write interfaces only for things we do not control: `TitleProvider` and `EmailSender`. Repositories are concrete classes, tested against real Postgres.

## Considered Options

- **No joins across modules**: cleaner, but impractical for library sorting and filters.
- **Four layer folders and repository interfaces in every module**: more ceremony than small modules justify. Rules can target file names just as well.

## Consequences

- `library/index.ts` does not export the owner's view of an entry, so other modules have no route to a note.
- Table files may import other modules' table files, for foreign keys only.
- Every table with user data has a foreign key to the user that deletes its rows with the user. Deleting an account therefore needs no list of modules.
