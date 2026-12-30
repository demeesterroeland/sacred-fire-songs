# Bug #785: header keeps the avatar after the server clears a suspended session

## Tasks

- [x] Root cause: `initialUser` comes from the root layout, which a soft navigation never re-renders
- [x] Red → green: BDD cookie check, then header tests for pathname change, focus / visibility and single sign-out
- [x] Remove the #777 prop sync and its test
- [x] Update §6.7 of the design document and add a changelog fragment
- [ ] CI green, owner verification on a preview and merge

## Walkthrough

The #777 fix watched the `initialUser` prop, and its test changed that prop by hand. In the app the prop is computed in the root layout and stays the same during soft navigation, so the header never noticed that the proxy had cleared a suspended session.

`useServerSessionGuard` (mounted in `Header`) now looks for the auth cookie on each pathname change and on focus / visibility change. When a user is held but the cookie is gone, it clears the query cache, song draft and PDF cache, signs out locally and calls `router.refresh()`. The cookie check needs no Auth request; `@supabase/ssr` writes the cookie with `httpOnly: false`, and its browser client depends on reading it.

The #777 code was removed: it did not run on soft navigation, and after `router.refresh()` it would have signed out a second time, also when `getUser()` failed for another reason.

Known limit: an idle tab keeps its header until it navigates, or gets focus after another tab received the suspension answer.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-06 | **Bug / Auth (#785)**: root cause, cookie-based server session guard, tests and docs. (estimate) | 1.0 |
