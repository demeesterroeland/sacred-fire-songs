---
file: docs/design/application-analysis&design.md
date: 2026-12-25
---
Fix (#974): in the practice drawer (tab Listen) the default reference player is laid out from the first render. `selectedMedia` used to start as `null`, so every player wrapper was `display: none` while its iframe started to load and became visible one effect later; the iframe loaded at 0 x 0. Mobile Chrome 159 does not deliver taps to a cross-origin player that went through this, which made the browser test of the YouTube mini player fail on mobile Chrome. `selectedMedia` now starts as the default provider (`defaultProvider`), the other players stay hidden. Test: `rehearsalDrawerAccess.test.tsx`.
