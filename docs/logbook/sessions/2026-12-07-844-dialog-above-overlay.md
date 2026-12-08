# #844: dialogs under their own overlay

## Tasks

- [x] Check the suspected cause against the portal structure of Radix
- [x] Failing tests first, then dialog, bottom sheet and delete confirmation
- [x] Keep auto-scroll pausing on a touch inside a sheet
- [ ] CI green, owner check on beta with the password manager, and merge

## Walkthrough

On beta the "Invite user" and "Create user" dialogs were dimmed and a click on a field closed them. Overlay and content were two children of `<body>` with the same z-index, and a password manager extension that keeps its menu last in `<body>` reverses their order. The content of the dialog, the bottom sheet and the delete confirmation is now a child of its overlay. A child is always above its parent, so no order can hide it, and no extra z-index numbers were needed. The cause was reproduced in headless Chrome with the extension's rule (old components: field unreachable, new components: reachable), not with the real extension.

One side effect needed a change: auto-scroll treated everything inside a sheet backdrop as "do not pause". Now only the backdrop itself does.

## Time

| Date | Activity | Hours |
| --- | --- | --- |
| 2026-12-07 | **Fix/UI (#844)**: cause, three modals, tests, browser check and docs. (estimate) | 1.0 |
