# Changelog

## [1.12.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.11.1...v1.12.0) (2026-12-25)


### ✨ New features

* **analytics:** optional analytics script tag, off unless configured ([#969](https://github.com/demeesterroeland/sacred-fire-songs/issues/969)) ([30a854b](https://github.com/demeesterroeland/sacred-fire-songs/commit/30a854b49c072748d3fa2896f38367706f099233))


### 🐛 Bug fixes

* **auth:** show the own song list right after signing in ([#968](https://github.com/demeesterroeland/sacred-fire-songs/issues/968)) ([f30ccf3](https://github.com/demeesterroeland/sacred-fire-songs/commit/f30ccf3d07cbd9c22511a9522093b92791e13a77))
* **songs:** browser tests read the guest song list without the cache ([#962](https://github.com/demeesterroeland/sacred-fire-songs/issues/962)) ([#972](https://github.com/demeesterroeland/sacred-fire-songs/issues/972)) ([e8a9d15](https://github.com/demeesterroeland/sacred-fire-songs/commit/e8a9d1538eae3f81b05c729ee48a0f23c1306a18))


### ⚡ Performance

* **songs:** cache the public song list and counts for guests ([#965](https://github.com/demeesterroeland/sacred-fire-songs/issues/965)) ([070600e](https://github.com/demeesterroeland/sacred-fire-songs/commit/070600e9ab18a23907c628e648c3e0022fc9b1f6))


### 📖 Documentation

* **readme:** describe the current self-hosted deployment ([#958](https://github.com/demeesterroeland/sacred-fire-songs/issues/958)) ([97264a0](https://github.com/demeesterroeland/sacred-fire-songs/commit/97264a0a66cc92ab1c7b4a3fd020da762fa9b134))

## [1.11.1](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.11.0...v1.11.1) (2026-12-15)


### 🐛 Bug fixes

* **mcp:** review polish for Epic 8.1 (refusal code, atomic reorder, admin audit, version redirects) ([#939](https://github.com/demeesterroeland/sacred-fire-songs/issues/939)) ([79dfb11](https://github.com/demeesterroeland/sacred-fire-songs/commit/79dfb1184fd8d04ae55eddb88349e72f248e61fd))
* **recording:** log the files the clean-up removed on one line ([#753](https://github.com/demeesterroeland/sacred-fire-songs/issues/753)) ([#928](https://github.com/demeesterroeland/sacred-fire-songs/issues/928)) ([d1e178e](https://github.com/demeesterroeland/sacred-fire-songs/commit/d1e178e8a6fa21921af519c0e16096d9e7b8803b))
* stop link prefetching and show a message instead of a blank screen ([#950](https://github.com/demeesterroeland/sacred-fire-songs/issues/950)) ([#951](https://github.com/demeesterroeland/sacred-fire-songs/issues/951)) ([9832a29](https://github.com/demeesterroeland/sacred-fire-songs/commit/9832a29923dc39ecfe1557e6a70afa5e6ec86f55))


### 📖 Documentation

* **logbook:** session for the Epic 12.1 orchestration ([#943](https://github.com/demeesterroeland/sacred-fire-songs/issues/943)) ([0c4c1c4](https://github.com/demeesterroeland/sacred-fire-songs/commit/0c4c1c4f11829690020f05481503ad7b10d98407))

## [1.11.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.10.0...v1.11.0) (2026-12-09)


### ✨ New features

* **admin:** delete a user account, by an admin or by the member ([#912](https://github.com/demeesterroeland/sacred-fire-songs/issues/912)) ([#917](https://github.com/demeesterroeland/sacred-fire-songs/issues/917)) ([6b10f2f](https://github.com/demeesterroeland/sacred-fire-songs/commit/6b10f2fd4ebb08c94ff9ae61d782e701ff7ee240))
* **mcp:** /api/mcp endpoint for AI clients ([#710](https://github.com/demeesterroeland/sacred-fire-songs/issues/710)) ([#914](https://github.com/demeesterroeland/sacred-fire-songs/issues/914)) ([1465a30](https://github.com/demeesterroeland/sacred-fire-songs/commit/1465a30bf4b4934c9821d1450cc511d5a8c63244))
* **mcp:** admin view of access tokens and a global MCP switch ([#915](https://github.com/demeesterroeland/sacred-fire-songs/issues/915)) ([#921](https://github.com/demeesterroeland/sacred-fire-songs/issues/921)) ([e4521bc](https://github.com/demeesterroeland/sacred-fire-songs/commit/e4521bca04e2f4b441eb8efd4f14109195f79fb7))
* **mcp:** lyrics and chords of a song version, with transpose and capo ([#712](https://github.com/demeesterroeland/sacred-fire-songs/issues/712)) ([#919](https://github.com/demeesterroeland/sacred-fire-songs/issues/919)) ([4740b30](https://github.com/demeesterroeland/sacred-fire-songs/commit/4740b300a45589f6b68f91b46bba96907946c720))
* **mcp:** playlist and favourite tools, token session limits ([#713](https://github.com/demeesterroeland/sacred-fire-songs/issues/713)) ([#923](https://github.com/demeesterroeland/sacred-fire-songs/issues/923)) ([f826cb4](https://github.com/demeesterroeland/sacred-fire-songs/commit/f826cb4c32a310c463f2acbe28f11eb54c8e77b4))
* **mcp:** search and browse tools, song resource and plan_playlist prompt ([#711](https://github.com/demeesterroeland/sacred-fire-songs/issues/711)) ([#918](https://github.com/demeesterroeland/sacred-fire-songs/issues/918)) ([9ce595b](https://github.com/demeesterroeland/sacred-fire-songs/commit/9ce595b396c92b099d1ea780427d504af411398b))
* **recording:** clean up audio files that no recording uses ([#753](https://github.com/demeesterroeland/sacred-fire-songs/issues/753)) ([#924](https://github.com/demeesterroeland/sacred-fire-songs/issues/924)) ([8316238](https://github.com/demeesterroeland/sacred-fire-songs/commit/831623824b6e55c9dff531514e9dca876f41bdd0))


### 🐛 Bug fixes

* **recording:** keep the file of a recording with its owner ([#753](https://github.com/demeesterroeland/sacred-fire-songs/issues/753)) ([#920](https://github.com/demeesterroeland/sacred-fire-songs/issues/920)) ([9749f93](https://github.com/demeesterroeland/sacred-fire-songs/commit/9749f93e0d41b180b736b2b29e47e30bc9bbfde1))
* **test:** every script and test that opens a database refuses one that is not local ([#907](https://github.com/demeesterroeland/sacred-fire-songs/issues/907)) ([#911](https://github.com/demeesterroeland/sacred-fire-songs/issues/911)) ([ed2bd30](https://github.com/demeesterroeland/sacred-fire-songs/commit/ed2bd307229243dfff7983e374fd251e1418f49b))


### 📖 Documentation

* **mcp:** client set-up and self-hosting guides, linked from Access tokens ([#916](https://github.com/demeesterroeland/sacred-fire-songs/issues/916)) ([#922](https://github.com/demeesterroeland/sacred-fire-songs/issues/922)) ([776b1fc](https://github.com/demeesterroeland/sacred-fire-songs/commit/776b1fca0236e62eb2f23d29009f4b93dec9206b))

## [1.10.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.9.3...v1.10.0) (2026-12-08)


### ✨ New features

* **admin:** change a user's role with audit log ([#277](https://github.com/demeesterroeland/sacred-fire-songs/issues/277)) ([#677](https://github.com/demeesterroeland/sacred-fire-songs/issues/677)) ([3e8ca65](https://github.com/demeesterroeland/sacred-fire-songs/commit/3e8ca65726f1f7136c7dcff2a0ad6ce990089ce2))
* **admin:** green – add regenerate OTP UI panel, audit log entry, and i18n keys ([87c5e1f](https://github.com/demeesterroeland/sacred-fire-songs/commit/87c5e1f54b2e530d1a8cb891123bdaf1202941e6))
* **admin:** green – add regenerateUserOtp core and server action ([0c3723a](https://github.com/demeesterroeland/sacred-fire-songs/commit/0c3723a90bbb5f6a55bc76907359d543bb476190))
* **admin:** invite or create users with a role ([#275](https://github.com/demeesterroeland/sacred-fire-songs/issues/275)) ([#679](https://github.com/demeesterroeland/sacred-fire-songs/issues/679)) ([84d7265](https://github.com/demeesterroeland/sacred-fire-songs/commit/84d726517e84e1672761bb91f996760c9ec9ba87))
* **admin:** list the singers that members invited ([#887](https://github.com/demeesterroeland/sacred-fire-songs/issues/887)) ([#888](https://github.com/demeesterroeland/sacred-fire-songs/issues/888)) ([4c91d7a](https://github.com/demeesterroeland/sacred-fire-songs/commit/4c91d7ad05ecbabaf35956f7efd06678b4d4f812))
* **admin:** regenerate one-time password for existing users ([2af4118](https://github.com/demeesterroeland/sacred-fire-songs/commit/2af41183d163add04e74a114cd211a57f8b99dbf))
* **admin:** resend an expired invitation ([#714](https://github.com/demeesterroeland/sacred-fire-songs/issues/714)) ([#836](https://github.com/demeesterroeland/sacred-fire-songs/issues/836)) ([05ac4bd](https://github.com/demeesterroeland/sacred-fire-songs/commit/05ac4bd0ba83398794e22b0cba964f6d485f79d1))
* **admin:** suspend and reactivate user accounts ([#678](https://github.com/demeesterroeland/sacred-fire-songs/issues/678)) ([64536c1](https://github.com/demeesterroeland/sacred-fire-songs/commit/64536c1ff04173bb151c4d485cecba4c0ab759cd))
* **auth:** force a password change after a one-time password ([#719](https://github.com/demeesterroeland/sacred-fire-songs/issues/719)) ([#837](https://github.com/demeesterroeland/sacred-fire-songs/issues/837)) ([5e77695](https://github.com/demeesterroeland/sacred-fire-songs/commit/5e776951827e6543a2e0cf9cc636cd31addf792e))
* **auth:** remember preferred sign-in mode via cookie ([#770](https://github.com/demeesterroeland/sacred-fire-songs/issues/770)) ([#772](https://github.com/demeesterroeland/sacred-fire-songs/issues/772)) ([3a1acce](https://github.com/demeesterroeland/sacred-fire-songs/commit/3a1acceca577174e864a83d9f13ed5e4520090e8))
* **auth:** show/hide toggle on non-empty password fields ([#768](https://github.com/demeesterroeland/sacred-fire-songs/issues/768)) ([#769](https://github.com/demeesterroeland/sacred-fire-songs/issues/769)) ([08a711f](https://github.com/demeesterroeland/sacred-fire-songs/commit/08a711f58351f052480c257e035de619e55658c7))
* **ci:** warn about uncaught mutants in the lines a PR changes ([#694](https://github.com/demeesterroeland/sacred-fire-songs/issues/694)) ([#867](https://github.com/demeesterroeland/sacred-fire-songs/issues/867)) ([1b23f55](https://github.com/demeesterroeland/sacred-fire-songs/commit/1b23f55e4e5dfe9eef861efdbd4fc99f5a8978c4))
* **db:** derive song chords and melody flags in the database ([#551](https://github.com/demeesterroeland/sacred-fire-songs/issues/551)) ([#792](https://github.com/demeesterroeland/sacred-fire-songs/issues/792)) ([16aefc7](https://github.com/demeesterroeland/sacred-fire-songs/commit/16aefc73631e0f9e6383b8ba58abbdab97196855))
* **db:** enforce public take consent invariants ([#558](https://github.com/demeesterroeland/sacred-fire-songs/issues/558)) ([#776](https://github.com/demeesterroeland/sacred-fire-songs/issues/776)) ([9b3db04](https://github.com/demeesterroeland/sacred-fire-songs/commit/9b3db049e55c6d0e463b105f35a74ccf8289d439))
* **email:** bring all e-mail templates in line with UX v3 ([#632](https://github.com/demeesterroeland/sacred-fire-songs/issues/632)) ([#676](https://github.com/demeesterroeland/sacred-fire-songs/issues/676)) ([f3f6c5b](https://github.com/demeesterroeland/sacred-fire-songs/commit/f3f6c5be7c2df12356d5848bb01de7ab2e18c1b5))
* **invite:** invite a credited singer by e-mail ([#674](https://github.com/demeesterroeland/sacred-fire-songs/issues/674)) ([#842](https://github.com/demeesterroeland/sacred-fire-songs/issues/842)) ([eae6559](https://github.com/demeesterroeland/sacred-fire-songs/commit/eae65592561e8e7eec206888647194103c37f197))
* **mcp:** access tokens settings tab (Story 8.1.2) ([#800](https://github.com/demeesterroeland/sacred-fire-songs/issues/800)) ([2d5d72f](https://github.com/demeesterroeland/sacred-fire-songs/commit/2d5d72f7e2bd97898a8bbcef77192347d6a8ee2b))
* **mcp:** add secure personal access token storage ([#775](https://github.com/demeesterroeland/sacred-fire-songs/issues/775)) ([441940e](https://github.com/demeesterroeland/sacred-fire-songs/commit/441940ec687c0ff7eb27b67a82333966ce625dd4))
* **mcp:** personal access token → session bridge (Story 8.1.3) ([#796](https://github.com/demeesterroeland/sacred-fire-songs/issues/796)) ([c487436](https://github.com/demeesterroeland/sacred-fire-songs/commit/c487436021f6750e7432322acaf008a1c96132fa))
* **nav:** show Link suggestions in Sidebar for gatekeepers and admins ([#779](https://github.com/demeesterroeland/sacred-fire-songs/issues/779)) ([#780](https://github.com/demeesterroeland/sacred-fire-songs/issues/780)) ([433d2ea](https://github.com/demeesterroeland/sacred-fire-songs/commit/433d2ea37ae82aa025ace52dca667dec6356677c))
* **recording:** link credited recordings when the singer confirms their e-mail ([#675](https://github.com/demeesterroeland/sacred-fire-songs/issues/675)) ([#831](https://github.com/demeesterroeland/sacred-fire-songs/issues/831)) ([2078300](https://github.com/demeesterroeland/sacred-fire-songs/commit/20783009cf35339a2438b0a6f90808886c55e4bc))
* **recording:** making a recording private takes effect immediately ([#849](https://github.com/demeesterroeland/sacred-fire-songs/issues/849)) ([#853](https://github.com/demeesterroeland/sacred-fire-songs/issues/853)) ([19e1900](https://github.com/demeesterroeland/sacred-fire-songs/commit/19e1900f07010a5a00fa74e12d7aa1513f4e9c72))
* **recording:** no new links to suspended accounts, and tell the singer about linked recordings ([#847](https://github.com/demeesterroeland/sacred-fire-songs/issues/847), [#848](https://github.com/demeesterroeland/sacred-fire-songs/issues/848)) ([#856](https://github.com/demeesterroeland/sacred-fire-songs/issues/856)) ([37e7f73](https://github.com/demeesterroeland/sacred-fire-songs/commit/37e7f7316f0bdf3337d0e17b0eb413dfc5d8af81))
* **recording:** plain wording for the singer of a recording ([#851](https://github.com/demeesterroeland/sacred-fire-songs/issues/851)) ([c4e4165](https://github.com/demeesterroeland/sacred-fire-songs/commit/c4e4165f53b24631792cccc4936535b4d1bccee5))
* **recording:** the singer can hear the recording they are added to ([#892](https://github.com/demeesterroeland/sacred-fire-songs/issues/892)) ([#894](https://github.com/demeesterroeland/sacred-fire-songs/issues/894)) ([4279789](https://github.com/demeesterroeland/sacred-fire-songs/commit/42797898e91ba3fa77cc39d9943798aa86854525))
* **recording:** warn when no singer invitation is sent, and an alias setting for test servers ([#880](https://github.com/demeesterroeland/sacred-fire-songs/issues/880)) ([#881](https://github.com/demeesterroeland/sacred-fire-songs/issues/881)) ([3134dd5](https://github.com/demeesterroeland/sacred-fire-songs/commit/3134dd5ae08364bdeb61f6041fb6381e0155829a))
* **songs:** gatekeepers suggest links too, reviewers never decide their own ([#668](https://github.com/demeesterroeland/sacred-fire-songs/issues/668)) ([#669](https://github.com/demeesterroeland/sacred-fire-songs/issues/669)) ([14e77b0](https://github.com/demeesterroeland/sacred-fire-songs/commit/14e77b0f9becd98aa4cc1ac1759ecff9c8e71c13))
* **songs:** suggest a song as a version of another song ([#598](https://github.com/demeesterroeland/sacred-fire-songs/issues/598)) ([#658](https://github.com/demeesterroeland/sacred-fire-songs/issues/658)) ([2f73f05](https://github.com/demeesterroeland/sacred-fire-songs/commit/2f73f0586cb175323bc496646dee385766817272))


### 🐛 Bug fixes

* **a11y:** always move focus into the Practice drawer when it opens ([#671](https://github.com/demeesterroeland/sacred-fire-songs/issues/671)) ([4fa7e3d](https://github.com/demeesterroeland/sacred-fire-songs/commit/4fa7e3d5fe663ddbce7140f8a54b7fa46e2b9e75)), closes [#664](https://github.com/demeesterroeland/sacred-fire-songs/issues/664)
* **admin:** restore suspension metadata on rollback ([aa2322f](https://github.com/demeesterroeland/sacred-fire-songs/commit/aa2322fb428ec4cf4690081cba43385c1e12dce6))
* **admin:** restore suspension metadata on rollback ([1468874](https://github.com/demeesterroeland/sacred-fire-songs/commit/1468874672686c8e526f33224e9000edfafc1295))
* **auth:** clear cached playlist PDFs on every sign-out, run the PDF export scenarios ([#799](https://github.com/demeesterroeland/sacred-fire-songs/issues/799)) ([#871](https://github.com/demeesterroeland/sacred-fire-songs/issues/871)) ([aaa3790](https://github.com/demeesterroeland/sacred-fire-songs/commit/aaa3790d710f6fbf7ae1a69091b0ab62dca84d91))
* **auth:** header turns guest when the server cleared the session ([#785](https://github.com/demeesterroeland/sacred-fire-songs/issues/785)) ([#789](https://github.com/demeesterroeland/sacred-fire-songs/issues/789)) ([222cd8b](https://github.com/demeesterroeland/sacred-fire-songs/commit/222cd8be5e71935289b5263b5525181bcaa964a4))
* **auth:** keep link redirects on the site and always ask new members for a name ([#857](https://github.com/demeesterroeland/sacred-fire-songs/issues/857)) ([4c82349](https://github.com/demeesterroeland/sacred-fire-songs/commit/4c82349bfc1da84394cd08ebe34e359f1ca9b4bc))
* **auth:** remove the code field after sign-up ([#889](https://github.com/demeesterroeland/sacred-fire-songs/issues/889)) ([05a5306](https://github.com/demeesterroeland/sacred-fire-songs/commit/05a5306dbc6181755e48fba90eb6f39599aa1260))
* **auth:** sync useAuth and broadcast local signOut when server clears session ([#777](https://github.com/demeesterroeland/sacred-fire-songs/issues/777)) ([#778](https://github.com/demeesterroeland/sacred-fire-songs/issues/778)) ([2c8772d](https://github.com/demeesterroeland/sacred-fire-songs/commit/2c8772d84176a6b43934f8d9ccc087bfb16f50de))
* **chords:** property tests for ChordPro and transposing, and the bugs they found ([#802](https://github.com/demeesterroeland/sacred-fire-songs/issues/802)) ([607cb2d](https://github.com/demeesterroeland/sacred-fire-songs/commit/607cb2d3a2b729a6650a0586090b153c996f5f12))
* **ci:** repair develop after parallel merges (dangling step ref, duplicate migration version) ([#781](https://github.com/demeesterroeland/sacred-fire-songs/issues/781)) ([1d52013](https://github.com/demeesterroeland/sacred-fire-songs/commit/1d520139282b5780b53211acce0026a94ffe85b6))
* **ci:** reserve the Supabase ports so the stack starts reliably ([#869](https://github.com/demeesterroeland/sacred-fire-songs/issues/869)) ([#876](https://github.com/demeesterroeland/sacred-fire-songs/issues/876)) ([5f63470](https://github.com/demeesterroeland/sacred-fire-songs/commit/5f6347025329a949eb5d41a75fe8278237c848d3))
* **ci:** serialise image builds per ref so :develop never ends on an older commit ([#795](https://github.com/demeesterroeland/sacred-fire-songs/issues/795)) ([578c9b8](https://github.com/demeesterroeland/sacred-fire-songs/commit/578c9b8d8ca3ed41c303e72d9478b2803c894cf1))
* **db:** give the singer invitation migration its own version ([#880](https://github.com/demeesterroeland/sacred-fire-songs/issues/880)) ([#885](https://github.com/demeesterroeland/sacred-fire-songs/issues/885)) ([d3932f7](https://github.com/demeesterroeland/sacred-fire-songs/commit/d3932f796ed0840c6635b8f826092d44dad41e07))
* **db:** history works on a fresh database, and API roles lose table rights that RLS does not guard ([#813](https://github.com/demeesterroeland/sacred-fire-songs/issues/813)) ([#865](https://github.com/demeesterroeland/sacred-fire-songs/issues/865)) ([062053f](https://github.com/demeesterroeland/sacred-fire-songs/commit/062053f78b563e8faa54c6e884a6b2b650e54452))
* **db:** migrator refuses duplicate migration versions ([#788](https://github.com/demeesterroeland/sacred-fire-songs/issues/788)) ([de5b3ad](https://github.com/demeesterroeland/sacred-fire-songs/commit/de5b3ad5e3c92e01bf943684c6f1844ea897f6ae))
* **db:** revocation of an access token is write-once ([#804](https://github.com/demeesterroeland/sacred-fire-songs/issues/804)) ([e394004](https://github.com/demeesterroeland/sacred-fire-songs/commit/e3940049700540a536e63263931e1c8563091a58))
* **db:** suspended accounts cannot write through SECURITY DEFINER functions ([#810](https://github.com/demeesterroeland/sacred-fire-songs/issues/810)) ([2b30c65](https://github.com/demeesterroeland/sacred-fire-songs/commit/2b30c6505104c03ccfb9fb3cf6c1ef66acc230ea))
* **docs:** docs:release --dry-run writes nothing ([#864](https://github.com/demeesterroeland/sacred-fire-songs/issues/864)) ([1297812](https://github.com/demeesterroeland/sacred-fire-songs/commit/1297812c2f19c2ad0961a6a8a15d30e57a0a51e9))
* **docs:** let docs:release add a story that is described in another section ([#852](https://github.com/demeesterroeland/sacred-fire-songs/issues/852)) ([#854](https://github.com/demeesterroeland/sacred-fire-songs/issues/854)) ([c135b9d](https://github.com/demeesterroeland/sacred-fire-songs/commit/c135b9de063f17ea37ff228b0edba5c2d192f68e))
* **docs:** validate docs fragments so docs:release can run ([#793](https://github.com/demeesterroeland/sacred-fire-songs/issues/793)) ([9a8e857](https://github.com/demeesterroeland/sacred-fire-songs/commit/9a8e857a8146e27f5e1f566b9211488db1ba9786))
* **e2e:** smoke tests work without a database connection ([#899](https://github.com/demeesterroeland/sacred-fire-songs/issues/899)) ([ee35ad4](https://github.com/demeesterroeland/sacred-fire-songs/commit/ee35ad419c33353cfae7bd8fe11808107220aff1))
* **e2e:** the test database setup refuses a database that is not local ([#900](https://github.com/demeesterroeland/sacred-fire-songs/issues/900)) ([0b477d6](https://github.com/demeesterroeland/sacred-fire-songs/commit/0b477d63e2f5e56b92756fbfb0e97c502a6a259b))
* **guard:** check PowerShell and GitHub tools, and block when the check cannot run ([#863](https://github.com/demeesterroeland/sacred-fire-songs/issues/863)) ([73bdfee](https://github.com/demeesterroeland/sacred-fire-songs/commit/73bdfee301ddddade074f2d1570c7dff0a3d1387))
* **mcp:** keep token sessions out of catalog curation and require an own JWT secret ([#822](https://github.com/demeesterroeland/sacred-fire-songs/issues/822)) ([#833](https://github.com/demeesterroeland/sacred-fire-songs/issues/833)) ([4429185](https://github.com/demeesterroeland/sacred-fire-songs/commit/4429185b47a1a6a6d88e0da9c38817ca732cbe7a))
* **mcp:** token limits never lock out valid tokens; song-link functions refuse token sessions ([#808](https://github.com/demeesterroeland/sacred-fire-songs/issues/808)) ([#820](https://github.com/demeesterroeland/sacred-fire-songs/issues/820)) ([369870e](https://github.com/demeesterroeland/sacred-fire-songs/commit/369870eb259cc2028a56560f782a7371b0075b2a))
* **playlists:** show "Playlist not found" for a private or missing playlist ([#832](https://github.com/demeesterroeland/sacred-fire-songs/issues/832)) ([ab9c2a0](https://github.com/demeesterroeland/sacred-fire-songs/commit/ab9c2a094bbd94ab61f4d5b4ff26bed10d8565c2))
* **scripts:** story sync never overrides a recorded status ([#735](https://github.com/demeesterroeland/sacred-fire-songs/issues/735)) ([77451a2](https://github.com/demeesterroeland/sacred-fire-songs/commit/77451a232fe886bb98e500cafa995e94338ba762))
* **seed:** tag counts use the natural logarithm ([#901](https://github.com/demeesterroeland/sacred-fire-songs/issues/901)) ([53a4de6](https://github.com/demeesterroeland/sacred-fire-songs/commit/53a4de6571753d2614e67b1132d9c030a426f457))
* **songs:** a bar line is not a chord, and the last pending song scenarios run ([#799](https://github.com/demeesterroeland/sacred-fire-songs/issues/799)) ([#882](https://github.com/demeesterroeland/sacred-fire-songs/issues/882)) ([8d6f387](https://github.com/demeesterroeland/sacred-fire-songs/commit/8d6f3878e3b6c367b37ad4843a1ddc8682248703))
* **songs:** artist review follow-ups from [#790](https://github.com/demeesterroeland/sacred-fire-songs/issues/790) ([#751](https://github.com/demeesterroeland/sacred-fire-songs/issues/751)) ([#816](https://github.com/demeesterroeland/sacred-fire-songs/issues/816)) ([296a9d6](https://github.com/demeesterroeland/sacred-fire-songs/commit/296a9d65e211b42f09553e93e7dcc854895833c8))
* **songs:** save every artist, also when a similar name exists ([#751](https://github.com/demeesterroeland/sacred-fire-songs/issues/751)) ([#790](https://github.com/demeesterroeland/sacred-fire-songs/issues/790)) ([a0a2543](https://github.com/demeesterroeland/sacred-fire-songs/commit/a0a2543e59e7328122a1012ca5713cf66e13ac8f))
* **ui:** keep dialogs above their own overlay ([#844](https://github.com/demeesterroeland/sacred-fire-songs/issues/844)) ([#850](https://github.com/demeesterroeland/sacred-fire-songs/issues/850)) ([0176c41](https://github.com/demeesterroeland/sacred-fire-songs/commit/0176c41ad41f313b31b894cc154ac6b5bf960e80))


### 📖 Documentation

* **admin:** document Story 3.6.11 ([#766](https://github.com/demeesterroeland/sacred-fire-songs/issues/766)) and sync artifacts ([ec349e0](https://github.com/demeesterroeland/sacred-fire-songs/commit/ec349e0aecb40c13283c3ef05648cc9e07588fdf))
* **agents:** red → green TDD commit cycle ([#680](https://github.com/demeesterroeland/sacred-fire-songs/issues/680)) ([31a2b58](https://github.com/demeesterroeland/sacred-fire-songs/commit/31a2b58eefdc6aeefb4ce0d99c13659b7bb6067d))
* **stories:** sync epic & user stories with GitHub, add MCP epic ([#734](https://github.com/demeesterroeland/sacred-fire-songs/issues/734)) ([903f95d](https://github.com/demeesterroeland/sacred-fire-songs/commit/903f95d0045b519dbd40bdf3c9649338c6138fbb))

## [1.9.3](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.9.2...v1.9.3) (2026-11-24)


### 🐛 Bug fixes

* **ui:** show the real public song count in the search placeholder ([#657](https://github.com/demeesterroeland/sacred-fire-songs/issues/657)) ([#659](https://github.com/demeesterroeland/sacred-fire-songs/issues/659)) ([459eb74](https://github.com/demeesterroeland/sacred-fire-songs/commit/459eb74faf9ee1ee93bdb9ef13adbed6c2cc5936))

## [1.9.2](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.9.1...v1.9.2) (2026-11-23)


### 🐛 Bug fixes

* **auth:** Favorites gate for guests and next= on every sign-in link ([#600](https://github.com/demeesterroeland/sacred-fire-songs/issues/600)) ([#616](https://github.com/demeesterroeland/sacred-fire-songs/issues/616)) ([d050f87](https://github.com/demeesterroeland/sacred-fire-songs/commit/d050f871355b3e1a880c2d4dcb349146caba2cfa))
* **auth:** GuestGate for guests on Drafts ([#600](https://github.com/demeesterroeland/sacred-fire-songs/issues/600)) ([#634](https://github.com/demeesterroeland/sacred-fire-songs/issues/634)) ([729fab9](https://github.com/demeesterroeland/sacred-fire-songs/commit/729fab9765a69ab4039946a9f16f1b99f7ddfb3f))
* **ci:** never tag release images latest ([#602](https://github.com/demeesterroeland/sacred-fire-songs/issues/602)) ([#614](https://github.com/demeesterroeland/sacred-fire-songs/issues/614)) ([4ffb14d](https://github.com/demeesterroeland/sacred-fire-songs/commit/4ffb14d0e501489f629ba7ae5359dac6b9751323))
* **i18n:** share dialog no longer promises recordings cannot be downloaded ([#603](https://github.com/demeesterroeland/sacred-fire-songs/issues/603)) ([#613](https://github.com/demeesterroeland/sacred-fire-songs/issues/613)) ([2d553ea](https://github.com/demeesterroeland/sacred-fire-songs/commit/2d553eafaef84bb151ff7a4be17ff4350664b2fb))
* **playlists:** do not create a playlist when the field loses focus ([#604](https://github.com/demeesterroeland/sacred-fire-songs/issues/604)) ([#612](https://github.com/demeesterroeland/sacred-fire-songs/issues/612)) ([9716ee7](https://github.com/demeesterroeland/sacred-fire-songs/commit/9716ee7cecac566eaecf60c735448e17d6101bd6))
* **practice:** show the drawer tabs when a version has takes but no media ([#601](https://github.com/demeesterroeland/sacred-fire-songs/issues/601)) ([#617](https://github.com/demeesterroeland/sacred-fire-songs/issues/617)) ([8533a1e](https://github.com/demeesterroeland/sacred-fire-songs/commit/8533a1eb76f9ce8fb29bd987a35d996af65b8185))
* **privacy:** clear the Add Song draft at sign-out ([#610](https://github.com/demeesterroeland/sacred-fire-songs/issues/610)) ([b674049](https://github.com/demeesterroeland/sacred-fire-songs/commit/b6740490e87b459c35ef3b1cd08a033bb174b63b))
* **song:** never cut off the beats in the technical line on a phone ([#601](https://github.com/demeesterroeland/sacred-fire-songs/issues/601)) ([#618](https://github.com/demeesterroeland/sacred-fire-songs/issues/618)) ([99e16b6](https://github.com/demeesterroeland/sacred-fire-songs/commit/99e16b69e4b9b1b741ba938dbe1703a85a8ff751))
* **ui:** sober tokens in the admin area ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485)) ([#637](https://github.com/demeesterroeland/sacred-fire-songs/issues/637)) ([646c7ec](https://github.com/demeesterroeland/sacred-fire-songs/commit/646c7ecc704182331cec23c203e51b8b4ab7a03e))
* **ui:** sober tokens in the remaining small files ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485)) ([#638](https://github.com/demeesterroeland/sacred-fire-songs/issues/638)) ([c30c763](https://github.com/demeesterroeland/sacred-fire-songs/commit/c30c7639196eeec6643f2b88cfe09ebcb3f82a73))
* **ui:** sober tokens in the song form ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485) song form group) ([#635](https://github.com/demeesterroeland/sacred-fire-songs/issues/635)) ([52268ba](https://github.com/demeesterroeland/sacred-fire-songs/commit/52268baa62450e0aa816662eadfacb2cfe9dc7eb))
* **ui:** sober tokens on auth and feedback pages ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485)) ([#636](https://github.com/demeesterroeland/sacred-fire-songs/issues/636)) ([007110d](https://github.com/demeesterroeland/sacred-fire-songs/commit/007110dc01353d7f3fd2e7c431fa3121a6b7bd60))


### 📖 Documentation

* **598:** apply cross-review to plan and mockup ([0866c13](https://github.com/demeesterroeland/sacred-fire-songs/commit/0866c132ca277b3d9baf13fe45732957635dbe2d))
* **598:** plan and mockup for suggesting a song as a version ([15ef785](https://github.com/demeesterroeland/sacred-fire-songs/commit/15ef785ef60fa32d59937f4a2759dc014bca9f4b))
* **598:** plan and mockup for suggesting a song as a version ([a929401](https://github.com/demeesterroeland/sacred-fire-songs/commit/a9294014d8e9a9da86fa5b3165043a6138a614bf))
* **logbook:** follow-ups from the Nov 14 sync ([#639](https://github.com/demeesterroeland/sacred-fire-songs/issues/639)) ([#642](https://github.com/demeesterroeland/sacred-fire-songs/issues/642)) ([1f6a489](https://github.com/demeesterroeland/sacred-fire-songs/commit/1f6a489903c31806ee285c3e5e0b9dc19af4b859))
* **stories:** roles table matches code; add Story 4.6.8 ([eb06db1](https://github.com/demeesterroeland/sacred-fire-songs/commit/eb06db18ce07e3a905c7c91c3425b73b635d9b91))
* **stories:** roles table matches code; add Story 4.6.8 ([bd3fce2](https://github.com/demeesterroeland/sacred-fire-songs/commit/bd3fce2609a244bd7a074e59f3e497bf8c767c15))

## [1.9.1](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.9.0...v1.9.1) (2026-11-23)


### 🐛 Bug fixes

* **auth:** pass Supabase API proxy redirects to the browser ([#624](https://github.com/demeesterroeland/sacred-fire-songs/issues/624)) ([c550d87](https://github.com/demeesterroeland/sacred-fire-songs/commit/c550d87ef54d54ab81de4c1eeb9f40b72d2e2a83))

## [1.9.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.8.0...v1.9.0) (2026-11-13)


### ✨ New features

* **ux:** promote UX v3 to develop ([#585](https://github.com/demeesterroeland/sacred-fire-songs/issues/585)) ([700aafc](https://github.com/demeesterroeland/sacred-fire-songs/commit/700aafc90d594b48ecfab980fecf700f95962e5e))


### 🐛 Bug fixes

* "Private" and "No artist" wording; redirect old /explore links ([#571](https://github.com/demeesterroeland/sacred-fire-songs/issues/571)) ([337b47c](https://github.com/demeesterroeland/sacred-fire-songs/commit/337b47ca2a991ad2651e73ab9c4fe059c9e6f0cf))
* **test:** placeholder seed accounts in catalog-edit steps; language filter known limit ([#593](https://github.com/demeesterroeland/sacred-fire-songs/issues/593)) ([265bc79](https://github.com/demeesterroeland/sacred-fire-songs/commit/265bc79717c9bca19e196dbd10d8d525979b1c37))
* **ui:** sober colours in playlist surfaces ([#582](https://github.com/demeesterroeland/sacred-fire-songs/issues/582)) ([d590274](https://github.com/demeesterroeland/sacred-fire-songs/commit/d5902746f098a3163a211fb42ce1a70ac7e4ff45))
* **ui:** sober tokens in account settings ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485) group 5) ([#581](https://github.com/demeesterroeland/sacred-fire-songs/issues/581)) ([88ac788](https://github.com/demeesterroeland/sacred-fire-songs/commit/88ac788b375af183c9c7b27a5b2533b8cfe3d545))

## [1.8.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.7.1...v1.8.0) (2026-11-13)


### ✨ New features

* **db:** songbook data model — songbooks, per-book versions, translations ([#504](https://github.com/demeesterroeland/sacred-fire-songs/issues/504)) ([#527](https://github.com/demeesterroeland/sacred-fire-songs/issues/527)) ([fb37db1](https://github.com/demeesterroeland/sacred-fire-songs/commit/fb37db1830c18f42ceaa3149bcb11cd2ef12cd7c))
* **home:** recently added in the category and song list columns ([#489](https://github.com/demeesterroeland/sacred-fire-songs/issues/489)) ([f795fdf](https://github.com/demeesterroeland/sacred-fire-songs/commit/f795fdfa18d6c1159599fbd64e812c2e27782baf)), closes [#488](https://github.com/demeesterroeland/sacred-fire-songs/issues/488)
* **home:** same layout for members with personal library counts ([#491](https://github.com/demeesterroeland/sacred-fire-songs/issues/491)) ([0adbaf5](https://github.com/demeesterroeland/sacred-fire-songs/commit/0adbaf546471c1fa39c5b81f5660a443ab4af099))
* **profile:** one badge per role on a profile page (Story 6.1.38) ([#548](https://github.com/demeesterroeland/sacred-fire-songs/issues/548)) ([a8ce834](https://github.com/demeesterroeland/sacred-fire-songs/commit/a8ce8347f0bb1aebcd66e253ddc1997d5ca0a9ab))
* **profile:** play recordings from a singer profile (Story 6.1.37) ([#496](https://github.com/demeesterroeland/sacred-fire-songs/issues/496)) ([b1892c9](https://github.com/demeesterroeland/sacred-fire-songs/commit/b1892c99d2a778bd0dbed2fa55c9c54a18beb338))
* **ux:** UX v2 design rework (Epic 6.1) ([#428](https://github.com/demeesterroeland/sacred-fire-songs/issues/428)) ([37a22be](https://github.com/demeesterroeland/sacred-fire-songs/commit/37a22be7b5d0a6ea03c1255dac7d3c1a6553eaee))


### 🐛 Bug fixes

* **privacy:** claim share e-mails on the server only ([#495](https://github.com/demeesterroeland/sacred-fire-songs/issues/495)) ([4a37c13](https://github.com/demeesterroeland/sacred-fire-songs/commit/4a37c138cac73154b43978965f872ee425f98abc))
* **privacy:** read other members through public_profiles ([#487](https://github.com/demeesterroeland/sacred-fire-songs/issues/487)) ([9d3e378](https://github.com/demeesterroeland/sacred-fire-songs/commit/9d3e37830236377ec4330920097fc82875c632e3))
* **profile:** play profile recordings through the app origin ([#525](https://github.com/demeesterroeland/sacred-fire-songs/issues/525)) ([99a3b12](https://github.com/demeesterroeland/sacred-fire-songs/commit/99a3b12709ef4d2b6f202371aec67c1b1cb01f28))
* **songs:** delete a song from its menu only, not from list rows ([#493](https://github.com/demeesterroeland/sacred-fire-songs/issues/493)) ([91129e1](https://github.com/demeesterroeland/sacred-fire-songs/commit/91129e14c83acd0208cf112cf2b79138ecbbd5fe))
* **ui:** one neutral tag style, token-only tag editors ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485) group 1) ([#537](https://github.com/demeesterroeland/sacred-fire-songs/issues/537)) ([399a4cb](https://github.com/demeesterroeland/sacred-fire-songs/commit/399a4cb94dbca87e37b46074602c9594faa24f49))
* **ui:** sober tokens in the Practice drawer and singer dialog ([#485](https://github.com/demeesterroeland/sacred-fire-songs/issues/485) group 3) ([#541](https://github.com/demeesterroeland/sacred-fire-songs/issues/541)) ([e9b31e8](https://github.com/demeesterroeland/sacred-fire-songs/commit/e9b31e8090eda88b998ff26fbe936b1e44fffc1e))

## [1.7.1](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.7.0...v1.7.1) (2026-11-06)


### 🐛 Bug fixes

* **db:** correct data access rules ([#473](https://github.com/demeesterroeland/sacred-fire-songs/issues/473)) ([a8bf780](https://github.com/demeesterroeland/sacred-fire-songs/commit/a8bf7800efbd24ffefe8f3e2ea87ee512099fb29))

## [1.7.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.6.0...v1.7.0) (2026-11-04)


### ✨ New features

* **admin:** Epic 3.6 / Story 3.6.1 – admin user overview, details & contributions ([46e6c96](https://github.com/demeesterroeland/sacred-fire-songs/commit/46e6c96ebbb952359f9568c8247011d43f6928d6))
* **admin:** implement Epic 3.6 & Story 3.6.1 user overview, details and contributions ([#257](https://github.com/demeesterroeland/sacred-fire-songs/issues/257), [#258](https://github.com/demeesterroeland/sacred-fire-songs/issues/258)) ([d98a343](https://github.com/demeesterroeland/sacred-fire-songs/commit/d98a343079fb73ad1225cc46954bff8becc02fe2))
* **admin:** sort users by name and songs, clickable rows, listbox role/sort pickers ([#306](https://github.com/demeesterroeland/sacred-fire-songs/issues/306)) ([ec1c6bd](https://github.com/demeesterroeland/sacred-fire-songs/commit/ec1c6bd41eb1a5658b5219526e747c8911949428))
* **e2e:** support a separate password per test role ([#337](https://github.com/demeesterroeland/sacred-fire-songs/issues/337)) ([95aa40c](https://github.com/demeesterroeland/sacred-fire-songs/commit/95aa40c66a36a022a798e1bb22e14d3df7b18e3d))
* **export:** embed DejaVu Sans for unicode accents, fix menu trigger and add login prompt ([f8cdf83](https://github.com/demeesterroeland/sacred-fire-songs/commit/f8cdf83155fcd360d6ffd76530199f8d22f71b74))
* **i18n:** add Spanish, Italian, Russian, Quechua, French and Portuguese ([#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246)) ([e02d16f](https://github.com/demeesterroeland/sacred-fire-songs/commit/e02d16f2aa556d8ae5bf3f843243e54c2c697e46))
* **i18n:** redesign language picker as an ember listbox ([#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246)) ([87be9c8](https://github.com/demeesterroeland/sacred-fire-songs/commit/87be9c84ed2014ffaba7b85d5f3e303346403a7c))
* **i18n:** request-scoped locale, language switcher and full UI migration ([#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246)) ([72b5f7c](https://github.com/demeesterroeland/sacred-fire-songs/commit/72b5f7c63696fe36577db8de25f4dfef0b98774c))
* implement multi language i18n ([#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246)) ([8d58e66](https://github.com/demeesterroeland/sacred-fire-songs/commit/8d58e668818903a76f71a7725dbe07a5ed065787))
* implement multi-language support (i18n) ([#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246)) ([23c369f](https://github.com/demeesterroeland/sacred-fire-songs/commit/23c369fe5579a9761c152b1230f1546c1e4fc71b))
* **pdf:** export musician setlists to printable ceremony PDF (closes [#18](https://github.com/demeesterroeland/sacred-fire-songs/issues/18)) ([42f32b9](https://github.com/demeesterroeland/sacred-fire-songs/commit/42f32b99b5abc4822ac1807ef7fc4a91fde85ca5))
* **pdf:** implement setlist PDF export using ChordSheetJS and jsPDF (closes [#18](https://github.com/demeesterroeland/sacred-fire-songs/issues/18)) ([a8bb045](https://github.com/demeesterroeland/sacred-fire-songs/commit/a8bb045d1261a084bf147abdc9ed5343b8ded8e6))
* **skills:** add masterplan-orchestrator reusable skill ([dde8d28](https://github.com/demeesterroeland/sacred-fire-songs/commit/dde8d28d586f75c0453d8b54150db9d444310e7f))


### 🐛 Bug fixes

* **admin:** repair user detail query and cover Story 3.6.1 with unit, BDD and e2e tests ([#258](https://github.com/demeesterroeland/sacred-fire-songs/issues/258)) ([c35db4d](https://github.com/demeesterroeland/sacred-fire-songs/commit/c35db4dd7e320794995dc31f51e92b656c5df95b))
* **admin:** stop clipping the focus ring on the role and sort selects ([e1296b3](https://github.com/demeesterroeland/sacred-fire-songs/commit/e1296b30a76448f35d438006b2f377f3212ff1f2))
* **admin:** use the app's Library layout for admin screens ([ed87912](https://github.com/demeesterroeland/sacred-fire-songs/commit/ed87912707b284f45585498119cea78f39e524d5))
* **auth:** keep logged-in users on New Playlist ([#321](https://github.com/demeesterroeland/sacred-fire-songs/issues/321)) ([#322](https://github.com/demeesterroeland/sacred-fire-songs/issues/322)) ([26be0ca](https://github.com/demeesterroeland/sacred-fire-songs/commit/26be0ca9e654988a668b6132304a9389cfb47743))
* **ci:** open the Release Please PR against main ([#350](https://github.com/demeesterroeland/sacred-fire-songs/issues/350)) ([183006e](https://github.com/demeesterroeland/sacred-fire-songs/commit/183006e9db11b386b1fc6197118e856e4bb11213))
* **e2e:** make the full suite pass on develop ([#347](https://github.com/demeesterroeland/sacred-fire-songs/issues/347)) ([cf9e003](https://github.com/demeesterroeland/sacred-fire-songs/commit/cf9e003bcbcaef9aafc86a70e32668a247b5f597))
* **pdf:** footer site URL + song QR code, reuse unchanged PDFs ([#303](https://github.com/demeesterroeland/sacred-fire-songs/issues/303), [#304](https://github.com/demeesterroeland/sacred-fire-songs/issues/304)) ([#307](https://github.com/demeesterroeland/sacred-fire-songs/issues/307)) ([f0f0b4d](https://github.com/demeesterroeland/sacred-fire-songs/commit/f0f0b4d161d9e612095ea9625c570a8f79d404bb))
* **pdf:** resolve text overlap, add 3-part footer with song URL, and enforce 200 songs limit ([5991874](https://github.com/demeesterroeland/sacred-fire-songs/commit/5991874e5271ddc349d1b28a08ebbd7fd5838931))
* **security:** let the isolation guard pass commits without added lines ([#348](https://github.com/demeesterroeland/sacred-fire-songs/issues/348)) ([d120534](https://github.com/demeesterroeland/sacred-fire-songs/commit/d120534e39ee02beb8fa1a08f68e83ceda6d64ef))
* **security:** stop seeding shared test DBs with the public password ([#336](https://github.com/demeesterroeland/sacred-fire-songs/issues/336)) ([0a20fae](https://github.com/demeesterroeland/sacred-fire-songs/commit/0a20fae6550ea6726a9bfba7ef868e32c3ad04dd))


### 📖 Documentation

* add Epic 3.6 and Story 3.6.1 for administrative management ([965eb5c](https://github.com/demeesterroeland/sacred-fire-songs/commit/965eb5c7783d0e0de005829ab6fab98a6f747f09))
* add git workflow guide ([#260](https://github.com/demeesterroeland/sacred-fire-songs/issues/260)) ([8b32815](https://github.com/demeesterroeland/sacred-fire-songs/commit/8b32815f43aa5bf884500a27f3a191d49546c3bf))
* add release summary for PR [#220](https://github.com/demeesterroeland/sacred-fire-songs/issues/220) promotion ([72c05d5](https://github.com/demeesterroeland/sacred-fire-songs/commit/72c05d584ca23d5fcaa3d39efe8a975a1e7808b9))
* **admin:** sync design doc, stories, e2e overview and logbook for Story 3.6.1 ([#258](https://github.com/demeesterroeland/sacred-fire-songs/issues/258)) ([44abc8f](https://github.com/demeesterroeland/sacred-fire-songs/commit/44abc8f7ca3d3b6bd807ad66c28dda020b1620c5))
* **e2e:** neutralize staging E2E notes ([#334](https://github.com/demeesterroeland/sacred-fire-songs/issues/334)) ([bdc72e7](https://github.com/demeesterroeland/sacred-fire-songs/commit/bdc72e7375dd1bd869d2fb6a989de3e1437a853c))
* **i18n:** add Phase 1 hardcoded string audit for issue [#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246) ([32d937c](https://github.com/demeesterroeland/sacred-fire-songs/commit/32d937c78d5b505f4d66a8c5fca619d7aeb30049))
* **i18n:** design §6.4, i18n proposal/plan, ACC-07, logbook sync ([#246](https://github.com/demeesterroeland/sacred-fire-songs/issues/246)) ([067c3fd](https://github.com/demeesterroeland/sacred-fire-songs/commit/067c3fd8c4956661441dc557ded0ce9700021fec))
* **logbook:** sync session Nov 3–4 (test credentials, E2E green, guard fix) ([#349](https://github.com/demeesterroeland/sacred-fire-songs/issues/349)) ([beff1a9](https://github.com/demeesterroeland/sacred-fire-songs/commit/beff1a99060321ffb03dd917b4595f8c077d93f2))
* Phase 1 logbook, epic statuses and story 5.1.1 roadmap data ([2753694](https://github.com/demeesterroeland/sacred-fire-songs/commit/275369449308c2f98ad3ee3940c56d4a7df98d4b))
* **plan:** Gitflow CI/CD migration plan, decisions and Epic 5.1 tracking ([#308](https://github.com/demeesterroeland/sacred-fire-songs/issues/308)) ([b5759fd](https://github.com/demeesterroeland/sacred-fire-songs/commit/b5759fd10d4102606cbff5b3392d5f763069903c))
* sync logbooks and design doc for Story 4.2.1 PDF export ([bc63b29](https://github.com/demeesterroeland/sacred-fire-songs/commit/bc63b2939fdd8c71789ac3eac16686c50f807174))
* **workflow:** switch git workflow guide and start-issue.sh to Gitflow with develop ([#305](https://github.com/demeesterroeland/sacred-fire-songs/issues/305)) ([1de6bf3](https://github.com/demeesterroeland/sacred-fire-songs/commit/1de6bf30472c8396b10298964c4586fe493f09f4))

## [1.6.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.5.1...v1.6.0) (2026-09-27)


### ✨ New features

* **scripts:** print PR url on merge failure for easier manual recovery ([5a4671e](https://github.com/demeesterroeland/sacred-fire-songs/commit/5a4671e0406fcdd8a138d7b8820efe4c663d8f97))
* Unified Audio Experience ([#237](https://github.com/demeesterroeland/sacred-fire-songs/issues/237)) ([#247](https://github.com/demeesterroeland/sacred-fire-songs/issues/247)) ([d43226e](https://github.com/demeesterroeland/sacred-fire-songs/commit/d43226ee6ec6c975f424d99c58d4ee1745196d6c))
* unified audio experience ([#237](https://github.com/demeesterroeland/sacred-fire-songs/issues/237)) ([#256](https://github.com/demeesterroeland/sacred-fire-songs/issues/256)) ([e772b1f](https://github.com/demeesterroeland/sacred-fire-songs/commit/e772b1f1309e8e06b4ef5d957099ef8a43f6ed24))


### 🐛 Bug fixes

* **scripts:** automatically kill existing processes on port in restart.sh ([6fb6d1a](https://github.com/demeesterroeland/sacred-fire-songs/commit/6fb6d1aa525476aa0803ff1661db8b3d9763a7be))
* **scripts:** gracefully handle detached HEAD during gh pr merge in preview2prod script ([f1b906e](https://github.com/demeesterroeland/sacred-fire-songs/commit/f1b906efefadf0655b274581d51a98ea80e421df))
* **scripts:** use fuser instead of lsof for reliable port killing in restart script ([3b6bc4d](https://github.com/demeesterroeland/sacred-fire-songs/commit/3b6bc4d02629858619caaf09ee3019dcc3f5f9cc))

## [1.5.1](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.5.0...v1.5.1) (2026-09-26)


### 🐛 Bug fixes

* update run-migrations.sh path in Dockerfile.migrator ([8fa50ed](https://github.com/demeesterroeland/sacred-fire-songs/commit/8fa50edccc9e9df2ae26aa70dbbf9013d2af748b))

## [1.5.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.4.1...v1.5.0) (2026-09-26)


### ✨ New features

* add download button to rehearsal recordings list and verify in e2e ([7cb02c4](https://github.com/demeesterroeland/sacred-fire-songs/commit/7cb02c4ced75ec0d8a8db58081832521d00906cb))


### 🐛 Bug fixes

* **rehearsal:** eliminate spurious audio url error toast on delete and provide valid 3s audio fixture ([7d5e340](https://github.com/demeesterroeland/sacred-fire-songs/commit/7d5e3407a902de1eb87aec76e18e4e522d1ddfce))
* **rehearsal:** gracefully handle orphaned recordings and disable playback ([efd46e5](https://github.com/demeesterroeland/sacred-fire-songs/commit/efd46e590589310fd04b3d5803adb3f9aead5fef))
* **songs:** ensure stretched link covers full card and receives click events ([58b324b](https://github.com/demeesterroeland/sacred-fire-songs/commit/58b324bc0d96a4c1c1ff9728b41c7d3c6b4581e3))
* **ui:** resolve SongCard hydration error by removing nested anchor tags ([1c37281](https://github.com/demeesterroeland/sacred-fire-songs/commit/1c3728156f8772606e0bb70cf406b5c921fb400b))


### 📖 Documentation

* sync logbook artifacts on feature branch for issue [#230](https://github.com/demeesterroeland/sacred-fire-songs/issues/230) ([16fd0be](https://github.com/demeesterroeland/sacred-fire-songs/commit/16fd0bed72b62d4eaec4b7fdc7a77fed1d2e7649))

## [1.4.1](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.4.0...v1.4.1) (2026-09-25)

### ✨ New features

* **auth:** implement server-seeded hybrid auth to prevent FOUC ([fb03945](https://github.com/demeesterroeland/sacred-fire-songs/commit/fb03945bcbc82ef64eea2ac500486c8b57c7b91a))
* **auth:** instant local session hydration in useAuth and pulse loading state in UserProfile ([#233](https://github.com/demeesterroeland/sacred-fire-songs/issues/233)) ([43b5d9d](https://github.com/demeesterroeland/sacred-fire-songs/commit/43b5d9daa65876a90c5ab977ce32337c4e87cd80))

### 🐛 Bug fixes

* **auth:** immediately close user profile dropdown menu on logout to prevent visual flicker ([8ff248f](https://github.com/demeesterroeland/sacred-fire-songs/commit/8ff248f6f756171a414c9e1dd6dac15eef6b973b))
* **auth:** preserve real quickLogin in useAuth ([d03d997](https://github.com/demeesterroeland/sacred-fire-songs/commit/d03d997450be77af1ce1a5c2ca9de7e9fa310b2c))
* **ci:** use dynamic repository owner for GHCR image publishing ([c18fa4d](https://github.com/demeesterroeland/sacred-fire-songs/commit/c18fa4df647bf77d72b35acd29047bed9667dd40))

### 📖 Documentation

* **logbook:** sync artifacts for issue 233 auth hydration fix ([f06ef1b](https://github.com/demeesterroeland/sacred-fire-songs/commit/f06ef1b9370369d633cd806a5cfbd64abad7afac))

## [1.4.0](https://github.com/demeesterroeland/sacred-fire-songs/compare/v1.3.2...v1.4.0) (2026-08-14)

### ✨ New features

* **docker:** add roles init migration, storage, and studio services to docker-compose ([24c81f0](https://github.com/demeesterroeland/sacred-fire-songs/commit/24c81f0ac7eaae8aec1741cc34caa8acad3d174e))
* **docker:** add realtime and meta services to complete 11-service Supabase stack ([82010b6](https://github.com/demeesterroeland/sacred-fire-songs/commit/82010b6caa21d6371728612932e1d307fe207fac))
* **rehearsals:** add rich diagnostic logging for playback lifecycle, storage signing, DB metadata, and mime format checks ([#230](https://github.com/demeesterroeland/sacred-fire-songs/issues/230)) ([b037b37](https://github.com/demeesterroeland/sacred-fire-songs/commit/b037b373e2696de4779bb6b186dc09b072be46e0))
* **songs:** multi-artist tagging & autocomplete UI ([#195](https://github.com/demeesterroeland/sacred-fire-songs/issues/195), [#228](https://github.com/demeesterroeland/sacred-fire-songs/issues/228)) ([#231](https://github.com/demeesterroeland/sacred-fire-songs/issues/231)) ([068c1c6](https://github.com/demeesterroeland/sacred-fire-songs/commit/068c1c68874f2503f52094698598360e14fed532))

### 🐛 Bug fixes

* **api:** fallback proxy target to http://kong:8000 in route.ts ([f276b8f](https://github.com/demeesterroeland/sacred-fire-songs/commit/f276b8fd6669ec164fb339104516da3274e73d40))

## [1.3.2](https://github.com/demeesterroel/sacred-fire-songs/compare/v1.3.1...v1.3.2) (2026-08-10)

### ✨ New features

* **db:** add file_size_bytes column to user_recordings and capture upload size ([#218](https://github.com/demeesterroel/sacred-fire-songs/issues/218))

## [1.3.1](https://github.com/demeesterroel/sacred-fire-songs/compare/v1.3.0...v1.3.1) (2026-08-10)


### 🐛 Bug fixes

* **navigation:** display app version tag in sidebar footer ([#223](https://github.com/demeesterroel/sacred-fire-songs/issues/223))
* **song:** call router.refresh() on song edit success to bust Next.js router cache ([#225](https://github.com/demeesterroel/sacred-fire-songs/issues/225))


## [1.3.0](https://github.com/demeesterroel/sacred-fire-songs/compare/v1.2.0...v1.3.0) (2026-08-10)


### ✨ New features

* **migration:** add 20260810042500_add_user_recordings_position.sql for production database upgrade ([#222](https://github.com/demeesterroel/sacred-fire-songs/issues/222)) ([b0634eb](https://github.com/demeesterroel/sacred-fire-songs/commit/b0634eb6932a66eeffa63762cbf4dae4a2e18d75))
* **perf:** add --reuse flag to benchmark same song IDs across runs, default sample 50 ([853d22e](https://github.com/demeesterroel/sacred-fire-songs/commit/853d22e5a061e202bf9aab789f57c0139191d3a7))
* **perf:** add open-source single-target performance benchmark suite ([0b8fe8f](https://github.com/demeesterroel/sacred-fire-songs/commit/0b8fe8fc325730bc7ce0fbe13b1848eb01671d8c))
* **rehearsals:** add personal rehearsal recordings, audio file uploads, filtering, and drag-and-drop sorting ([#221](https://github.com/demeesterroel/sacred-fire-songs/issues/221)) ([9f91d60](https://github.com/demeesterroel/sacred-fire-songs/commit/9f91d608e2f770592fbb077fafe729cbfe8f8c8c))


### 📖 Documentation

* **logbook:** update master files for Release v1.2.0 ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([cfa4779](https://github.com/demeesterroel/sacred-fire-songs/commit/cfa4779f8aef0f5cac964515cc4b677801c27956))
* **logbook:** update master-walkthrough.md, master-tasks.md, and master-timetracking.md for Release v1.2.0 ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([fca05da](https://github.com/demeesterroel/sacred-fire-songs/commit/fca05daf0e4c7d95c975454bbba3c8e25e401d1f))
* **rule:** clarify local DEV Supabase CLI stack requirement in AGENTS.md ([51c695a](https://github.com/demeesterroel/sacred-fire-songs/commit/51c695a30690544dcbccb89488c802fd1131b6c0))

## [1.2.0](https://github.com/demeesterroel/sacred-fire-songs/compare/v1.1.0...v1.2.0) (2026-07-26)


### ✨ New features

* **cache:** configure 10-minute (600s) ISR revalidation for homepage and song library ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([69ef02f](https://github.com/demeesterroel/sacred-fire-songs/commit/69ef02f0318778665582b0e1c83ab6dfddf716f0))
* **perf:** add automatic HTML benchmark report generator ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([27acaf9](https://github.com/demeesterroel/sacred-fire-songs/commit/27acaf92ad47c663229ca3c0fbc0342aca66ba7a))
* **perf:** add persistent performance benchmark suite, fixtures, and historical reports ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([d5e19d9](https://github.com/demeesterroel/sacred-fire-songs/commit/d5e19d9e4f950ea05c679fd68ccc3d3cf1a1bfda))
* **perf:** automatic HTML performance benchmark report generator ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([0fec94a](https://github.com/demeesterroel/sacred-fire-songs/commit/0fec94abdf6d99513ece5966e2758ba6483de26e))
* **perf:** persistent multi-category performance benchmark suite & historical reporting ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([1aa5251](https://github.com/demeesterroel/sacred-fire-songs/commit/1aa52513e66ad882053507d9f2ed9c38a225b151))


### ⚡ Performance

* **cache:** configure 10-minute (600s) ISR revalidation for homepage and song library ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([a0e6401](https://github.com/demeesterroel/sacred-fire-songs/commit/a0e6401f8d592609d367bee81a4bad0ac67fc17b))


### 📖 Documentation

* **logbook:** update master-walkthrough.md, master-tasks.md, and master-timetracking.md ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([2e3a1aa](https://github.com/demeesterroel/sacred-fire-songs/commit/2e3a1aa86074117a791a99323d8fffe6fd3bf27a))
* **rules:** enforce committing logbook artifact updates on feature branch prior to PR merge ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([237cd2d](https://github.com/demeesterroel/sacred-fire-songs/commit/237cd2d448ca69b78dfaff245bc543c63523f15f))

## [1.1.0](https://github.com/demeesterroel/sacred-fire-songs/compare/v1.0.1...v1.1.0) (2026-07-26)


### ✨ New features

* **categories:** implement TagPill component and useTaxonomy hook ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([dbc5bb0](https://github.com/demeesterroel/sacred-fire-songs/commit/dbc5bb0598a6f463f15c8969974bd1a52398d71c))
* **tags:** display cached song count badges on TagPills ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([0433980](https://github.com/demeesterroel/sacred-fire-songs/commit/0433980102e1bce1fa8d9ee6ac58eb13df41c4fd))
* **tags:** display database category emojis in TagPill components across detail, form, and search ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([5e26538](https://github.com/demeesterroel/sacred-fire-songs/commit/5e265389b9719b6b81c4d64626f7748d6a403ce9))
* **tags:** implement Hybrid Tag Selector and align Song Detail badges ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([c488dc2](https://github.com/demeesterroel/sacred-fire-songs/commit/c488dc279a4b6db33046082179969f242b92067b))
* **tags:** unify CategoryGrid and SongCard tag pills with TagPill component ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([7b32ac7](https://github.com/demeesterroel/sacred-fire-songs/commit/7b32ac7e5198a3fd47a5198560504216016c1ed3))


### 🐛 Bug fixes

* **seeds:** update 02_profiles.sql seed role to expert ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([8d9083c](https://github.com/demeesterroel/sacred-fire-songs/commit/8d9083c29045c877a3de94c0a136ef26daa91aa7))
* **seeds:** update expert email address to expert@sfs.example ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([9ccc0bb](https://github.com/demeesterroel/sacred-fire-songs/commit/9ccc0bb5732860baaf6b1d324e0755c04a7c4dbb))
* **song-detail:** select emoji column in categories query ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([bf850ab](https://github.com/demeesterroel/sacred-fire-songs/commit/bf850abf2dec4f2b0d1fd7bb46078b119e6df4f8))
* **tags:** apply vibrant category colors to selectable TagPill variant in edit and search ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([4644c66](https://github.com/demeesterroel/sacred-fire-songs/commit/4644c6656a49c8ab293b3f7672ef4bff98948629))
* **tags:** use dynamic category colors in TagPill component ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([ff193b1](https://github.com/demeesterroel/sacred-fire-songs/commit/ff193b178e591c1a8a0931099faba01ff36510f2))
* **types:** add optional emoji to SongCardProps categories ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([7089543](https://github.com/demeesterroel/sacred-fire-songs/commit/7089543cc26a743bf6c25f330ced697885ccab15))


### 📖 Documentation

* **logbook:** sync session walkthrough for July 25 2026 category fixes, E2E suite, and release v1.0.1 ([08b9f1c](https://github.com/demeesterroel/sacred-fire-songs/commit/08b9f1c40e6260d4e20a27fef79400e790700598))
* **logbook:** update master-tasks.md and master-timetracking.md ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([9c4a305](https://github.com/demeesterroel/sacred-fire-songs/commit/9c4a30539673ec2f026bfccf9fd406d378e99b24))
* **logbook:** update master-walkthrough.md for July 26 session ([#210](https://github.com/demeesterroel/sacred-fire-songs/issues/210)) ([66c2629](https://github.com/demeesterroel/sacred-fire-songs/commit/66c2629c0f8462252c391b39ad54536f16bf904b))

## [1.0.1](https://github.com/demeesterroel/sacred-fire-songs/compare/v1.0.0...v1.0.1) (2026-07-25)


### 🐛 Bug fixes

* **categories:** group tags under correct parent headers in song form ([#205](https://github.com/demeesterroel/sacred-fire-songs/issues/205)) ([#206](https://github.com/demeesterroel/sacred-fire-songs/issues/206)) ([14b0529](https://github.com/demeesterroel/sacred-fire-songs/commit/14b05298bd81768b8c919e899007a7aa61650feb))
* **e2e:** update mobile viewports and iframe selectors for test suite ([#207](https://github.com/demeesterroel/sacred-fire-songs/issues/207)) ([#208](https://github.com/demeesterroel/sacred-fire-songs/issues/208)) ([2c2dc59](https://github.com/demeesterroel/sacred-fire-songs/commit/2c2dc59f70d5f319bda9d470d11aecc031c9a2bd))


### 📖 Documentation

* **infra:** remove environment and deployment docs from engine repo (moved to <infra-repo>) ([9d344e2](https://github.com/demeesterroel/sacred-fire-songs/commit/9d344e2d46bfd71c9345d4e034344cb4111d278a))
* **logbook:** sync session walkthrough for July 20 VPS migration & release v1.0.0 ([598d353](https://github.com/demeesterroel/sacred-fire-songs/commit/598d35313efd13b56c9efb1005bad2b27e482277))
* **release:** sanitize v1.0.0 release notes and changelog ([130692c](https://github.com/demeesterroel/sacred-fire-songs/commit/130692c100325698a385016a8f4b2e9f80db5fce))
* **security:** sanitize all logbook walkthroughs, task files, agent rules, and configs to remove private deployment info ([8313923](https://github.com/demeesterroel/sacred-fire-songs/commit/8313923f5df2b60fec53490705582726229c8130))
* **security:** sanitize environment guides and deployment docs to remove internal domain names ([ae56a0d](https://github.com/demeesterroel/sacred-fire-songs/commit/ae56a0db5c305c613144fc577fcc97ef6a884712))

## [1.0.0](https://github.com/demeesterroel/sacred-fire-songs/releases/tag/v1.0.0) (2026-07-20)

### ✨ Features

* **standalone build**: Enabled Next.js `output: 'standalone'` Docker container image generation.
* **runtime proxy**: Introduced dynamic runtime proxy route handler for `/supabase-api` resolving environment variables dynamically.
* **release automation**: Integrated `release-please` semantic versioning and GitHub Container Registry (GHCR) publishing workflow.
* **multi-tenancy & envs**: Support for isolated development, staging, and production database environments.
* **playlist curation**: Admin and Gatekeeper public playlist curation capabilities.
