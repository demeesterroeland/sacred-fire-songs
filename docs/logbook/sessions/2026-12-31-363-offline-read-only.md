# Story 4.3.7, #363: read-only mode, offline indicators, media notice, offline sign-out

## Tasks

- [x] Scenarios of Story 4.3.7 in line with the issue, tagged `@unit`, failing first
- [x] Connection state (`OfflineModeContext`) and `useOfflineReadOnly()`, banner, badge, media notice, `WriteLink`
- [x] Every write entry point from the audit greyed out with the hint and doing nothing (list in `lib/offline/writeEntryPoints.ts`)
- [x] Silent writes skipped offline (`recordSongView`, `updateLastSeen`, mark notifications read)
- [x] Offline sign-out: warning, local sign-out, library wipe
- [x] Contract test: every listed entry point asks the hook; the code is scanned for writers that are not listed
- [ ] The offline shell sets the state `server-unreachable` (done with Story 4.3.5, #361)
- [ ] Offline views of songs and playlists (Story 4.3.6, #362)

## Walkthrough

The app has one connection state with three values. In the normal app only the browser's own online flag drives it; the server renders `online`, so nothing differs during hydration. The offline shell will force `server-unreachable`. Everything that saves asks one hook, `useOfflineReadOnly()`, which says whether the app is read-only and gives the hint text. A control stays visible, greyed out with a tooltip, and its handler returns early, so a tap that slips through (a dialog that was already open when the connection dropped) still saves nothing.

Two lists keep this honest. `WRITE_ENTRY_POINTS` names every file that saves, and a contract test checks that each one asks the hook. A second test scans the client code for files that write (database calls, storage, auth updates, server actions) and fails for a file that is neither listed nor audited as no write, so a new save button cannot be forgotten. Removing a listed file makes it fail; I checked that once by hand.

Signing out offline cannot reach the server. `signOut({ scope: 'local' })` removes the session from the device first, so the network does not matter; the code then checks that the session cookie is really gone before it wipes the library and reports what happened. A failed wipe is told to the person, never hidden. Online sign-out did not change.

Not done here: the banner text for `server-unreachable` exists, but only the shell (4.3.5) will set that state. After an offline sign-out the page is not refreshed (a refresh asks the server); the header shows the signed-out state. Public takes that a guest hears in the practice drawer are replaced by the offline notice, like the other recordings.

An independent review (Gemini) and a second reading found cases the first tests missed, because those started offline instead of losing the connection halfway. Fixed: the sign-out question disappeared before the library was wiped; sign-out could wait for a silent server or for a token refresh of up to 30 seconds; an unsaved take and a typed playlist description were lost when the connection dropped; Create and "Yes, delete" stayed active in a field or question that was already open; the hint on a greyed-out button could not be read with mouse or keyboard. Known limit: on a touch screen a greyed-out button does not show its hint; there the banner explains it.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-31 | **Feature/Offline (Story 4.3.7, #363)**: read-only mode, indicators, media notice, offline sign-out, tests, review fixes. (estimate) | 7.0 |
