# Story 4.3.6, #362: browse, search and open songs offline

## Tasks

- [x] Answers for the queries of the app from the library on this device
- [x] User and navigation in the offline shell without the server
- [x] Views: Home, song list, song, playlists, one playlist, recently viewed
- [x] Messages for a song or playlist that is not stored, in 8 languages
- [x] Checked in Chromium with a production build
- [ ] Try it on a real phone (Story 4.3.8, #364)

## Walkthrough

The offline views are the online components. They already ask for their data with React Query, so the shell only swaps the client that answers: by query key, from IndexedDB. A question the library cannot answer is switched off, so nothing can slip through to the server. A second set of offline components would have drifted from the online one.

Checked in Chromium (phone size, production build, local database): the song list gave the same rows in the same order online and offline for eight combinations of sort, filters and search; the text of a song and of the playlists page was the same. The only request in the shell was the page address itself. It also works when the server refuses with 403 and without session cookies. Search, opening a song, going back (list and scroll position kept) and signing out were tried too.

Known limit: the song list draws every row at once, online and offline. With 4,400 made-up songs and a four times slowed processor it took about 7 seconds before the list showed, and about 6 seconds for a search. Home and a song took about half a second. Letting the browser skip rows outside the screen (`content-visibility`) brought the first number to 4 seconds in a trial; it is not built, because it changes the online list too.

An independent review (Gemini) found eight points. Fixed: after signing out in the shell, or without a library, the app no longer asks the server for songs or counts; the filter on new songs knows every viewed song, not only the last 50; the library is closed after signing out; the counts of a playlist with a missing song add up. Not changed: a possible flash of a zero on Home could not be reproduced, and favourites offline show a filled heart under "Recently added", which the online page leaves empty.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-31 | **Feature/Offline (Story 4.3.6, #362)**: local answers for the queries, offline views, browser checks. (estimate) | 3.0 |
