# Fix, #974: the YouTube iframe loaded hidden in the practice drawer

## Tasks

- [x] Promote `develop` to `main` for #962, #966 and #967: the full browser suite on the promotion pull request failed
- [x] Guest song list cache hid fixture songs the specs write straight into the database: `GUEST_SONGS_CACHE=off` for the Playwright web server (#962)
- [x] Find why the mobile Chrome test of the YouTube mini player fails on code that passed on 2026-12-15 (CI bisect, trace of the stub player)
- [x] Red → green: the default reference player is laid out from the first render (`selectedMedia` starts as the default provider)
- [ ] CI green, full browser suite green on the promotion, owner review and merge

## Walkthrough

The promotion pull request runs the whole browser suite (a pull request into `develop` runs only the smoke set), and it failed on four specs. Three of them were the guest list cache: specs insert fixture songs straight into the database, which no invalidation sees, and a guest list cached for 5 minutes did not show them. The browser tests now start the app with `GUEST_SONGS_CACHE=off`.

The fourth, "the mini player shows the YouTube reference and stays for Spotify" in `mobile-chrome-headless`, also fails on the commit from before that work, and it passed on 2026-12-15 on the same code. The CI runner image moved Google Chrome from 158 to 159 in between. A debug run with logging in the stub player showed: the app's handshake reaches the stub, Playwright reports its Play click as done, but the stub gets no pointer, touch or click event, only focus and blur, and it measured its own button as 0 x 0 at load. The cause is in the app: `selectedMedia` started as `null`, so the YouTube wrapper was `display: none` while the iframe loaded. The player is now visible from the first render. Chrome 159 with mobile emulation is the suspected trigger; it is not confirmed whether a real phone is affected.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-25 | **Fix (#974)**: promotion run, browser suite failures, CI bisect, player first render. (estimate) | 3.0 |
