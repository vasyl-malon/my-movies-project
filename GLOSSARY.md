# My Movies

A website where a person keeps a private library of the movies and series they have watched or want to watch, and can choose to share it.

## Language

### Catalog

**Title**:
A movie or a series, taken as a whole. Seasons and episodes are not titles.
_Avoid_: Film, show, item

**Media Type**:
Whether a **Title** is a `movie` or a `series`.
_Avoid_: Kind, category

**IMDb ID**:
The `tt…` identifier that uniquely identifies a **Title**.
_Avoid_: Title ID, OMDb ID

**IMDb Rating**:
The public score of a **Title** on IMDb, shown for information only. Never the same thing as a **Rating**.
_Avoid_: Rating, score

**Title Snapshot**:
Our stored copy of a **Title**'s catalog data.
_Avoid_: Cache, cached movie

**Partial Snapshot**:
A **Title Snapshot** holding only what a search result shows, such as name, year and **Media Type**.
_Avoid_: Stub, incomplete title

**Full Snapshot**:
A **Title Snapshot** that also holds the details shown on a title page, such as plot, genres and runtime.
_Avoid_: Complete title, detailed title

**Title Provider**:
The external catalog that **Titles** come from.
_Avoid_: Movie API, source

**Provider Quota**:
The number of requests the **Title Provider** allows per day, shared by the whole site.
_Avoid_: Rate limit, search limit

**Search Limit**:
The number of searches one **User** may send to the **Title Provider** per day.
_Avoid_: Quota

**Lookup Limit**:
The number of requests one **User** may cause to the **Title Provider** per day by opening **IMDb IDs** we have no **Title Snapshot** for. Separate from the **Search Limit**.
_Avoid_: Quota, title limit

### Library

**Library**:
All of one **User**'s **Entries**.
_Avoid_: List (reserved for future custom lists), collection, watchlist

**Entry**:
One **User**'s record of one **Title**. A user has at most one entry per title.
_Avoid_: Library item, record, log

**Entry Status**:
Where the **User** stands with a **Title**: `want_to_watch`, `watching`, `watched` or `dropped`.
_Avoid_: State, progress

**Watched**:
The **Entry Status** meaning the **User** has seen everything they intend to see for now. A series can be watched while more seasons are still to come.
_Avoid_: Completed, finished, caught up

**Rating**:
The **User**'s own score for a **Title**, a whole number from 1 to 10.
_Avoid_: Score, stars, IMDb rating

**Note**:
Short private text on an **Entry**, visible only to its owner.
_Avoid_: Review, comment

**Watch Date**:
The day the **User** finished a **Title**; for a series, the day they last finished it. Often unknown.
_Avoid_: Date added, log date

**Date Added**:
The day an **Entry** was created. Says nothing about when the **Title** was watched.
_Avoid_: Watch date

**Hidden Details**:
A **Rating** or **Watch Date** kept on an **Entry** whose current **Entry Status** does not allow it.
_Avoid_: Deleted, archived

### People and sharing

**Guest**:
A visitor who is not signed in.
_Avoid_: Anonymous user

**User**:
A person with an account, who owns exactly one **Library**.
_Avoid_: Member, customer

**Username**:
The unique, changeable name in the address of a **User**'s **Profile**. Users who have never shared do not have one.
_Avoid_: Handle, login, nickname

**Profile**:
The page through which a **User**'s **Library** can be seen by others.
_Avoid_: Account, user page

**Profile Visibility**:
Whether a **Profile** is `private` or `public`. Applies to the whole profile.
_Avoid_: Privacy level

**Stats**:
Summary figures worked out from a **Library**.
_Avoid_: Analytics, metrics
