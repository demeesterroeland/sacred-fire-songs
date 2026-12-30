# Roles & Glossary (draft)

**Version:** 0.19 | **Date:** Dec 8, 2026

## Changelog

| Version | Date | Change |
| :--- | :--- | :--- |
| 0.19 | Dec 8, 2026 | Roles table: deleting an account (#912); inviting, suspending and changing roles are no longer marked as planned. |
| 0.18 | Dec 7, 2026 | Roles: the admin portal has a list of singer invitations (#887). |
| 0.17 | Dec 7, 2026 | The glossary entry for the singer of a recording is now "Who is singing?" (#846). |
| 0.16 | Dec 6, 2026 | Glossary **Artist**: the artist filter ignores accents, artist categories do not; an edit does not yet unlink a removed or renamed artist's category (#803). |
| 0.15 | Dec 6, 2026 | Glossary: **Artist** (one per name, ignoring capitals and spacing but not accents) and how a song's artists live in `original_author`, `authors` and the artist categories (#751). |
| 0.14 | Nov 23, 2026 | Roles: Musician / Expert is a role, not a profile setting; Transpose is for musician, expert and admin only (not members or gatekeepers); rows not built yet are marked planned (#642 follow-up). |
| 0.13 | Nov 13, 2026 | Glossary: **Private** replaces Draft for a non-public song (#564); **No artist** distinguishes a missing author from an author entered as Traditional (#565). |
| 0.12 | Nov 13, 2026 | Transpose is in the song page toolbar, right after the Chords switch, and shows only while chords are on (no longer in the ⋮ menu; UX v3, #566). |
| 0.11 | Nov 13, 2026 | Glossary: Both (languages) in the switch **Original · Translation · Both**; the language switch only picks the language of the translation (UX v3, #517). |
| 0.10 | Nov 13, 2026 | Admin portal: **Catalog edits** (imported songs corrected in the app, kept safe from the next import; UX v3, #524). Glossary: Catalog edit. |
| 0.9 | Nov 13, 2026 | Roles: admins link a duplicate song as a version of another song; gatekeepers only songs they own (song page → ⋮ → **Link as a version of…**; both songs public or both private; UX v3, #512). Glossary: Linked song. |
| 0.8 | Nov 12, 2026 | Glossary: Language switch, the switch next to the version switch that shows a translation of the song (UX v3, #516). |
| 0.7 | Nov 11, 2026 | Glossary: Beats, the songbook beats of a version on the song page (UX v3, #510). |
| 0.6 | Nov 7, 2026 | Glossary: "recording" is now **recording**. |
| 0.5 | Nov 6, 2026 | Glossary: Version (switch under the song title, #395). |
| 0.4 | Nov 6, 2026 | Transpose is in the song page's **⋯ reading tools** (musician, expert and admin; UX v2, #394). |
| 0.1 | Nov 4, 2026 | First draft. Roles summarised from the Roles & Permissions table in `docs/logbook/epic&user stories.md`. |
| 0.3 | Nov 5, 2026 | Glossary: Shared with me (list of recordings shared with you, #399). |
| 0.2 | Nov 5, 2026 | Glossary: Practice replaces Rehearsal Space; Recording; Your recordings. |

## Roles

**Guest → Member → Gatekeeper → Admin**, plus **Musician / Expert**. *Musician* is not a profile setting a member can switch on; changing a role in the app is planned (#277). A gatekeeper has the member rights plus the gatekeeper rows. Rows marked *planned* are not built yet. The full table with issue numbers is the Roles & Permissions Summary in `docs/logbook/epic&user stories.md`.

| What | Guest | Member | Musician / Expert | Gatekeeper | Admin |
| :--- | :-: | :-: | :-: | :-: | :-: |
| Browse, search, read chords & lyrics | ✅ | ✅ | ✅ | ✅ | ✅ |
| Listen to reference tracks | ✅ | ✅ | ✅ | ✅ | ✅ |
| Favourites, history | — | ✅ | ✅ | ✅ | ✅ |
| Add songs, edit own songs | — | ✅ | ✅ | ✅ | ✅ |
| Playlists, PDF export | — | ✅ | ✅ | ✅ | ✅ |
| Record, share, publish own recordings | — | ✅ | ✅ | ✅ | ✅ |
| Transpose (song page toolbar, next to Chords) | — | — | ✅ | — | ✅ |
| Sheet music | — | — | planned | — | planned |
| Curate public playlists (add, remove, reorder, edit) | — | — | — | ✅ | ✅ |
| Link a duplicate song as a version of another song (song page → ⋮ → **Link as a version of…**; both songs public or both private) | — | — | — | ✅ own songs only (source and target) | ✅ any song |
| Edit details & links of any song | — | — | — | planned | ✅ |
| Flag songs, merge duplicates, feature playlists | — | — | — | planned | planned |
| Admin portal: users overview, singer invitations, catalog edits | — | — | — | — | ✅ |
| Invite, suspend, change the role of users | — | — | — | — | ✅ |
| Delete an account (blocked at once, deleted after 14 days; if the server offers it) | — | own account | own account | own account | ✅ any account |

## Glossary

| Word in the app | Meaning |
| :--- | :--- |
| Practice | Panel on a song with a **Listen** tab (reference tracks) and a **Record** tab (your recorder and **My recordings**). Replaces the old names Rehearsal Space, Voice Recorder and Recordings. |
| Version | One arrangement of a song (for example *Original*, *Simplified*, *Live*) with its own lyrics, key and recordings. Songs with several versions show a switch under the title. |
| Language switch | Grey switch next to **Original · Translation · Both** with the languages the song has a translation in, shown while you read **Translation** or **Both** and the song has more than one. Choosing a language shows that translation under the version you are reading; choosing a version returns to the original. |
| Both (languages) | Choice in the switch **Original · Translation · Both** of a song with a translation: each verse of the original with its translation, under it on a phone and side by side on a larger screen. Chords stay on the original. |
| Catalog edit | A correction made in the app to a song or version that came from an imported songbook catalog. The next import leaves it alone; admins find it under **Admin → Catalog edits**, download the list as JSON for the catalog, and press **Taken over** once the catalog has the correction. |
| Linked song | A duplicate an admin, or a gatekeeper who owns both songs, linked as a version of another song (both public or both private): its versions, recordings and playlist entries now live in that song, its title became an other title of it, and its old link opens it. The sheet shows what moves before you confirm; it cannot be undone. |
| Reference Track | YouTube / SoundCloud / Spotify version of the song. |
| Recording | An audio file you recorded or uploaded for a song. Private by default. |
| Shared with me | The list of recordings other members shared with you, under My recordings in Practice → Record. Each row says who shared it. Listen only. |
| Public (recording) | Recording everyone can hear, published with singer consent. |
| Who is singing? | The dialog that sets the singer of a recording; the name links to their profile when they have an account. |
| Smart playlist | Automatic list (Favorites, Your Songs, Private, Your recordings). |
| Private song | A song that is not public; it is visible to its owner and admins. The app labels its visibility **Private**, not Draft. |
| No artist | The localized label shown when a song has no author; **Traditional** is shown only when it was entered as an author. |
| Artist | A person or group credited on a song. One artist per name, ignoring capitals and spacing but not accents ("José" and "Jose" are two artists; the artist filter and the Artists page ignore accents and show them as one). In the data a song's artists live in three places: the author text as entered (`original_author`), the list of credited names (`authors`), and one artist category per name under **Artists** (listed with the categories); saving a song never drops an artist. An edit does not yet unlink the artist category of a removed or renamed artist (#803). |
| Magic Link | Sign-in link sent by e-mail, no password needed. |
| ChordPro (.cho) | Text format for songs with chords in brackets. |
| Capo | Fret where the capo goes; shown above the lyrics. |
| Beats | The beats of a version as printed in its songbook (e.g. `8`, `8y4`); shown on the song page after Key, Capo and Tuning when the book gives them. |
