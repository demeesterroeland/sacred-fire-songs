# Chore 10.1.16, #799: playlist PDF export scenarios run against the app

## Tasks

- [x] Check that the app has the behaviour of the 9 pending scenarios (footer QR code #303, PDF reuse and privacy #304)
- [x] Real steps for all 9, pending baseline of the `unit` profile 47 → 38
- [x] Red → green: signing out everywhere clears the cached playlist PDFs
- [x] Design §6.5 and changelog fragment
- [x] Independent review; findings fixed, two of them red → green
- [ ] CI green, owner review and merge

## Walkthrough

The app already had everything, covered by Vitest; only the Cucumber steps were stubs. The steps now press the real export hook (`usePlaylistPdfExport`), which calls the real server action, cache and PDF builder under the real language provider and auth hook. The test doubles are the two Supabase clients, IndexedDB, the DOM and the download (`testing/bdd/support/pdfExportApp.ts`). The footer and the QR codes are read back from the downloaded file (`testing/bdd/support/pdfReader.ts`). Where a scenario names two edits ("content or key", "title or description"), each one is tried on its own.

One app bug: the PDF cache was only emptied by "Sign out" in the account menu and by the server-cleared session guard. "Sign out everywhere" in Settings only raises `SIGNED_OUT`, so PDFs of private playlists stayed on the device. The `SIGNED_OUT` handler in `useAuth` now clears them. Other users were never served those files, the cache is keyed per user.

The review showed that sign-out now depends on the cache: a write or clear that the browser aborts never ended, and a database that never answers would keep "Sign out everywhere" waiting. An aborted transaction is now an error, and sign-out waits at most two seconds. The test double for sign-out waits for its subscribers like the real client, so a clear that is not awaited fails the scenario.

Left as is: a session that ends while the app is closed, or that the proxy clears on a full page load, raises no sign-out event, so its PDFs stay until the next sign-out.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Chore/Tests (#799)**: nine PDF export scenarios, sign-out cache fix, docs. (estimate) | 1.0 |
