# Partial and full title snapshots, refresh and removal

A search result does not include everything a title page shows, and getting the rest costs another OMDb request. So the backend saves search results as partial snapshots, and adding a title needs only its IMDb ID. **Adding never fails because of OMDb**, even if the quota runs out between the search and the tap.

- **Completing**: a partial snapshot becomes full after a user adds the title or opens its page. If that fails, the next page view by a user tries again.
- **Refreshing**: when a user opens a title page and the full snapshot is older than 30 days, they see the stored copy at once and it is refreshed in the background.
- **Never**: guests and library lists do not cause OMDb requests.
- **Removing**: if OMDb objects, we blank the snapshot fields but keep the title row and its IMDb ID. Entries stay valid, and the library shows a placeholder.

## Consequences

- The backend never accepts title data from the browser, only an IMDb ID.
- Title pages and library lists must handle missing details.
- D-14 is tested as "no OMDb request for a title with a fresh full snapshot". "Never fetch a stored title again" would forbid refreshing.
