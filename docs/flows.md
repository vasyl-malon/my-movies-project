# My Movies: flows

How each scenario works for the person using it. Decisions (D-n) and releases are in [product.md](product.md).

## 1. Sign in

**R1a, Google**
1. A guest opens the landing page and chooses "Sign in with Google".
2. On first sign-in an account is created with an empty, private library. No username is asked for.
3. The user lands on Home.

If a guest signs in from a title page, they return to that page.

**R2, email and password**
- Registration requires email verification. Passwords can be reset by email.
- If the address already belongs to a Google account, the person is told to sign in with Google. They can then add a password in settings (D-32).

## 2. Search and add (main scenario)

1. The user types in the search box on Home.
2. Matches from their own library appear as they type (R1b).
3. On Enter or a pause in typing, OMDb results appear in one list, each with poster, title, year and a movie/series badge. "Load more" fetches the next page.
4. Titles already in the library show their current status.
5. The user taps a status. The entry is saved at once.
6. After "Watched", a small optional panel offers a rating and "Watched today". Ignoring it leaves both empty.

| Situation | What happens |
| --- | --- |
| Nothing found | Message suggests checking the English title. From R1b it also suggests pasting an IMDb link. |
| IMDb link or ID entered (R1b) | The exact title is shown. |
| Link points to an episode or other type | Message: only movies and series are supported. |
| Daily search limit reached | Message says when search is available again. The library keeps working. |
| OMDb down or quota used up, R1a | Message to try again later. The library keeps working. |
| OMDb down or quota used up, R1b | Stored titles are searched, with a message that results are limited. |
| Poster missing | Placeholder. |

## 3. Title page

- Shows poster, title, year, plot, genres, runtime and IMDb rating. Missing values are left out.
- A user also sees their entry, or the status buttons if there is none.
- A guest sees the same title data and a prompt to sign in. If we do not have the title stored, the guest is asked to sign in to view it.
- For a user, an ID that OMDb does not have, or that is not a movie or series, shows a 404. We remember it for 7 days, and during that time guests get the 404 too.
- A user who reaches the daily Lookup Limit is told when they can look up new titles again. Stored titles still open.

## 4. Edit an entry

What each status allows:

| Status | Rating | Watch date | Note |
| --- | --- | --- | --- |
| `want_to_watch` | Hidden | Hidden | Yes |
| `watching` | Yes | Hidden | Yes |
| `watched` | Yes | Yes | Yes |
| `dropped` | Yes | Hidden | Yes |

- "Hidden" values are kept and return when the status allows them again (D-17, D-28).
- Rating, watch date and note are optional and can be cleared.
- The watch date can be today or earlier. The note holds up to 500 characters.

**Example: a new season.** A series is `watched` with a date and rating. The user sets it to `watching`: the date is hidden and the rating stays. When they set it back to `watched`, the old date returns and they can tap "Watched today" to replace it.

## 5. Delete an entry

- With no rating, note or watch date, it is deleted straight away.
- Otherwise a confirmation names what will be lost, including hidden values.
- Adding the title again later creates a fresh entry.

## 6. Browse the library

- Home shows the library below the search box, newest additions first.
- R1b adds filters by status, media type and rating, and sorting by date added, watch date, rating and title.
- Entries without a watch date or rating come last when sorting by that value.
- An empty library invites the user to search for something they watched recently.
- If filters match nothing, a "Clear filters" action is shown.

## 7. Share a profile (R2)

1. In settings the user turns on "Public profile".
2. The first time, they choose a username. Taken and reserved names are refused with the same "not available" message.
3. Before confirming, the screen lists what becomes visible (statuses and ratings) and what never does (notes and watch dates).
4. They get a link to `/u/{username}`.

- Turning it off makes the page return the same 404 as a profile that does not exist. The username is kept.
- Changing the username warns that old links will stop working and that someone else may claim the old name.
- Anyone with the link can view a public profile. Search engines are asked not to index it.

## 8. View stats (R3)

- Shown on the profile, both to its owner and, if public, to visitors.
- Counts by status and media type, average rating, rating distribution, top genres, and "Hours of movies watched".
- Series are not counted in hours. Movies without a known runtime are left out.
- Hidden ratings are not counted.

## 9. Delete an account (R2)

1. In settings the user chooses "Delete account".
2. A confirmation explains that the profile, entries, ratings and notes are permanently removed, and that encrypted backups are erased within 30 days.
3. After confirming, they are signed out and their public link returns a 404.
