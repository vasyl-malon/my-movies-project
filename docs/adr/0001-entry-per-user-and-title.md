# One entry per user and title, identified by IMDb ID

An entry is identified by its user and the title's IMDb ID, and holds the status, rating, note and watch date for the title as a whole, including series. We chose this over tracking seasons or individual viewings because it keeps logging to one tap, and the IMDb ID keeps a future IMDb or Letterboxd import possible.

## Consequences

- Season progress, if added, becomes a separate entity linked to the entry, so existing data does not change.
- There is no rewatch history: finishing a new season replaces the previous watch date.
- A title without an IMDb ID cannot be added, which rules out manual titles.
- Values the current status does not allow are kept but hidden, so code that reads entries for profiles or stats must exclude them.
