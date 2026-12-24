# My Movies: product

A mobile-first website where a person keeps a library of the movies and series they have watched or want to watch. The library is private by default and can be shared through a public profile.

Screens and step-by-step behaviour are in [flows.md](flows.md). Terms are defined in [GLOSSARY.md](../GLOSSARY.md). How it is built is in [architecture.md](architecture.md).

## Purpose and priorities

- Non-commercial: for the owner, friends and portfolio. No ads, no subscriptions.
- When those goals conflict, the owner's own use wins (D-15).
- R1 succeeds if the owner logs everything they watch for one month.
- Main scenario: add a title on a phone right after watching it.
- Solo developer, 5–15 hours a week.

## Roles

| Role | Can do |
| --- | --- |
| Guest | See the landing page, title pages we already have stored, and public profiles (R2). Cannot search or add. |
| User | Search, keep a library, and manage their own profile and account. |

There is no admin role in the MVP.

## Releases

| Release | Contents |
| --- | --- |
| R0 | Walking skeleton with no user-visible features. Check real OMDb search behaviour with a key (see Open items). |
| R1a | Landing page, Google sign-in, search with one-tap add, title page, editing and deleting entries, plain library sorted newest first, per-user search limit, OMDb attribution. Backups come last, before the month of real use. |
| R1b | Library filters and other sorting, instant library matches in search, IMDb link or ID in search, stored-title fallback when OMDb is unavailable. |
| R2 | Username and public profile, email and password sign-in, account deletion. |
| R3 | Stats. |

Account deletion must be live before friends are invited. Until then, the owner deletes accounts by hand on request.

## Decisions

IDs are stable. "Changed" means the decision differs from the original brief.

### Catalog and search

- **D-1** Title data comes from the OMDb API. User data lives in our own database.
- **D-10** Titles are found by search only. No trending or curated lists.
- **D-13** (changed) Search and all entry actions require sign-in. Guests can open title pages we already have stored. This protects the shared daily OMDb quota.
- **D-14** Only the backend calls OMDb. Title data is stored after the first fetch. Search runs on Enter or a pause in typing. See [ADR 0003](adr/0003-store-omdb-title-data.md).
- **D-19** Search shows one mixed list of movies and series with a type badge and "Load more". Episodes and other types are removed, so pages may be uneven in length.
- **D-20** Anyone with a Google account can sign up. Each user can make 100 OMDb searches a day, which normal use should not reach. Repeated searches answered from our own store do not count. Separately, each user can look up 100 titles a day that we do not have stored. See [ADR 0013](adr/0013-omdb-quota-cache-and-failures.md) and [ADR 0016](adr/0016-lookup-limit-and-stored-not-found.md).
- **D-21** When OMDb is down or the quota is used up, search covers stored titles only and says so. The library keeps working.
- **D-30** Search also accepts an IMDb link or ID, and says so when nothing is found.
- **D-31** There is one search box. It shows matches from the user's library as they type, then OMDb results. Results already in the library show their status.

### Entries

- **D-2** Statuses are `watched`, `want_to_watch`, `watching` and `dropped`.
- **D-3** A series is tracked as a whole in the MVP.
- **D-4** An entry is identified by user and IMDb ID. See [ADR 0001](adr/0001-entry-per-user-and-title.md).
- **D-5** (changed) A rating is a whole number from 1 to 10. A note is plain text of up to 500 characters. Both are optional.
- **D-16** Search results have one-tap status buttons. Rating, watch date and note can be added afterwards.
- **D-17** Moving to `want_to_watch` hides the rating and watch date without deleting them. They return when the status allows them again. Hidden details never appear on a public profile or in stats. The note stays visible to its owner.
- **D-18** For a series, `watched` means the user has seen everything they intend to for now. The user moves it back to `watching` when a new season arrives.
- **D-28** Only `watched` entries have a watch date. It cannot be in the future. Undated entries sort last.
- **D-29** Deleting an entry asks for confirmation only if it has a rating, note or watch date, including hidden ones.

### Library

- **D-27** Home and Library are one screen for users: search on top, the library below, newest additions first.

### Account and sign-in

- **D-9** (changed) Google sign-in in R1. Email and password, with verification and reset, in R2.
- **D-22** Users can permanently delete their account from R2. This removes the profile, entries, ratings and notes from the site at once. Encrypted backups keep a copy for up to 30 days ([ADR 0014](adr/0014-deployment-migrations-backups.md)). Data export is post-MVP.
- **D-32** One email address means one account. Someone who joined with Google is told to sign in that way, and can then add a password in settings.

### Privacy and sharing

- **D-6** Notes are always private and are never returned to anyone but their owner. See [ADR 0002](adr/0002-notes-never-leave-their-owner.md).
- **D-7** The library is private by default. One toggle makes the whole profile public at `/u/{username}`.
- **D-8** A private profile looks exactly like one that does not exist (404). This covers the profile page and its API. The form for choosing a username has to refuse taken names, so it requires sign-in, is rate-limited, and says only "not available" for both taken and reserved names.
- **D-23** A username is chosen when a user first makes their profile public. It can be changed at any time, with a warning that old links stop working. Common system words are reserved. A released username can be claimed by someone else.
- **D-24** A public profile shows all four statuses and ratings, but no watch dates and no notes.
- **D-25** Public profiles ask search engines not to index them.

### Stats

- **D-26** Stats show counts by status and media type, average rating, rating distribution, top genres, and hours for watched movies only, labelled as such. They also appear on a public profile.

### Scope

- **D-11** Mobile-first.
- **D-12** English only in the MVP, for both the interface and title data.
- **D-15** R1 is judged by the owner's own use for a month.
- **D-33** R1 ships in two slices, R1a then R1b, so real use can start sooner.

## Assumptions, now settled

- **A-1** Confirmed: one entry per title per user, with no rewatch history.
- **A-2** Changed: the watch date is empty by default, with a one-tap "Watched today" (D-28).
- **A-3** Confirmed: a rating can be set in `watched`, `watching` and `dropped`. In `want_to_watch` an existing one is hidden (D-17).
- **A-4** Changed: the username is chosen when first going public, not at first sign-in (D-23).
- **A-5** Confirmed: episodes are not titles (D-19).

## Not in the MVP

Season or episode progress, trending or curated lists, other languages, friends and activity feed, rewatch history, import from IMDb or Letterboxd, data export, manual titles, public reviews, comments or likes, recommendations, custom lists, browsing the catalog by genre or year, notifications other than sign-in emails, admin panel, native apps.

## Constraints

- OMDb's free key allows 1,000 requests a day for the whole site.
- OMDb content is labelled CC BY-NC 4.0: non-commercial use with attribution, so every page footer links to OMDb.
- Posters may be missing, so a placeholder is needed. The Poster API is for patrons only and is not used.
- Notes and private profiles must never leak through pages or the API.

## Accepted risks

- **OMDb terms.** OMDb's [Terms of Use](https://www.omdbapi.com/legal.htm) are stricter than its CC BY-NC label: they allow personal, non-commercial use and restrict copying and archiving. They do not mention caching (checked December 2026). We store title data as an accepted risk, and can remove it without losing entries if OMDb objects.
- **Portfolio visitors** must sign in to try search, so the landing page has to show the product well.
- **Old profile links** may lead to a different person after a username is released and claimed.

## Open items

- The list of reserved usernames (D-23).
- To decide before R1a: whether completing a partial snapshot counts towards the Lookup Limit ([ADR 0016](adr/0016-lookup-limit-and-stored-not-found.md)).
- To check in R0: what an unfiltered OMDb search returns, how many results a page holds, and which fields are included. If mixed results prove unusable, revisit D-19.
- To check in R0: when OMDb's daily quota resets and how it reports the limit ([ADR 0013](adr/0013-omdb-quota-cache-and-failures.md)).
- To check in R0: how long the first load takes on a phone after the site has been idle. Over 3 seconds reopens the hosting choice ([ADR 0006](adr/0006-free-hosting-vercel-neon.md)).
