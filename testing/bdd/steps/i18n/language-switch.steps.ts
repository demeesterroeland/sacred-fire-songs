// Story 6.2.13 (#516) — testing/bdd/features/i18n/language-switch.feature
import { Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createClient } from '@supabase/supabase-js';
import { DICTIONARIES, type Locale } from '../../../../lib/i18n';
import { SONG_SELECT } from '../../../../lib/songs/songSelect';
import { languageChangeSearch, viewChangeSearch } from '../../../../lib/songs/readingState';
import {
  ORIGINAL_VIEW,
  languageOptions,
  linkedLanguageChoice,
  linkedReadingView,
  resolveTranslation,
  translationTitle,
  type LanguageChoice,
  type SongTranslation,
} from '../../../../lib/songs/translations';
import { versionOptions, versionSearch, type VersionLike } from '../../../../lib/songs/versionSwitch';
import { profileIdByEmail, queryAsAnon, queryAsUser, seedDb } from '../../support/db';
import { SEEDED_EMAILS } from '../admin/access-policies.steps';
import { localApi } from '../library/songbook-source.steps';

const t = (k: string, vars?: Record<string, string | number>) => {
  const text = (DICTIONARIES.en as Record<string, string>)[k] ?? k;
  return vars ? text.replace(/\{(\w+)\}/g, (_m, name) => String(vars[name])) : text;
};

interface State {
  songTitle: string;
  translations: SongTranslation[];
  locale: Locale;
  choice: LanguageChoice | null;
  search: string;
}
const states = new WeakMap<object, State>();
const get = (w: object): State => {
  if (!states.has(w)) states.set(w, { songTitle: 'Mother Earth', translations: [], locale: 'en', choice: null, search: '' });
  return states.get(w)!;
};
const SONG = 'song-1';
const english: SongTranslation = { language: 'en', title: 'Mother Earth', lyrics: 'Mother earth, I hear you' };
const dutch: SongTranslation = { language: 'nl', title: 'Moeder Aarde', lyrics: 'Moeder aarde, ik hoor je' };

// ── @unit ─────────────────────────────────────────────────────────────────────

Given('a song with an English translation', function (this: object) {
  get(this).translations = [english];
});
Given('a song with Dutch and English translations', function (this: object) {
  get(this).translations = [english, dutch];
});
Given('a song with a Dutch translation that has no lyrics', function (this: object) {
  get(this).translations = [{ language: 'nl', title: 'Moeder Aarde', lyrics: '  ' }];
});
Given('a song without translations', function (this: object) {
  get(this).translations = [];
});

When('I pick {string} in the language switch', function (this: object, label: string) {
  const s = get(this);
  const option = languageOptions(s.translations, s.locale)!.find((o) => o.label === label);
  assert.ok(option, `no option "${label}"`);
  s.choice = { songId: SONG, language: option.value };
});
Then('the English lyrics are shown', function (this: object) {
  const s = get(this);
  assert.equal(resolveTranslation(s.translations, s.choice, SONG)?.lyrics, english.lyrics);
});
Then('the original lyrics are shown', function (this: object) {
  const s = get(this);
  assert.equal(resolveTranslation(s.translations, s.choice, SONG), null);
});
Then('the language switch offers {string}, {string} and {string}', function (this: object, a: string, b: string, c: string) {
  const s = get(this);
  assert.deepEqual(languageOptions(s.translations, s.locale)!.map((o) => o.label), [a, b, c]);
});
Then('the language switch offers {string} and {string}', function (this: object, a: string, b: string) {
  const s = get(this);
  assert.deepEqual(languageOptions(s.translations, s.locale)!.map((o) => o.label), [a, b]);
});
Then('the song has no language switch', function (this: object) {
  const s = get(this);
  assert.equal(languageOptions(s.translations, s.locale), null);
});
When('the app language is set to Dutch', function (this: object) {
  get(this).locale = 'nl';
});

Given('the address says {string}', function (this: object, search: string) {
  get(this).search = search;
});
When('I pick another version', function (this: object) {
  const s = get(this);
  s.search = versionSearch(s.search, 'v2', false);
});
When('I pick the language {string}', function (this: object, language: string) {
  const s = get(this);
  // A tap on the language switch runs the page's rule: the version and the view (Translation / Both) stay.
  const view = linkedReadingView(new URLSearchParams(s.search).get('view')) ?? ORIGINAL_VIEW;
  s.search = languageChangeSearch(s.search, language, view).search;
});
When('I pick the original', function (this: object) {
  // "Original" in the reader switch (#517): neither `?lang=` nor `?view=`.
  const s = get(this);
  s.search = viewChangeSearch(s.search, ORIGINAL_VIEW, 'en');
});
Then('the address is {string}', function (this: object, search: string) {
  assert.equal(get(this).search, search);
});

When('I open the song with {string}', function (this: object, search: string) {
  const s = get(this);
  s.choice = linkedLanguageChoice(SONG, new URLSearchParams(search).get('lang'));
});

Given(
  'a song titled {string} with an English translation titled {string} and a Dutch one titled {string}',
  function (this: object, title: string, en: string, nl: string) {
    const s = get(this);
    s.songTitle = title;
    s.translations = [
      { ...english, title: en },
      { ...dutch, title: nl },
    ];
  }
);
Then('the English translation shows no extra title', function (this: object) {
  const s = get(this);
  assert.equal(translationTitle(s.songTitle, s.translations[0]), null);
});
Then('the Dutch translation shows the title {string}', function (this: object, title: string) {
  const s = get(this);
  assert.equal(translationTitle(s.songTitle, s.translations[1]), title);
});

// ── @seed: row-level security ─────────────────────────────────────────────────

interface Seeded {
  publicSong: string;
  privateSong: string;
  ownerId: string;
}
const seeded = new WeakMap<object, Seeded>();

Given('a public song and a private song, each with a Dutch translation', async function (this: object) {
  const db = await seedDb();
  const ownerId = await profileIdByEmail(SEEDED_EMAILS.member);
  const add = async (title: string, isPublic: boolean) => {
    const { rows } = await db.query<{ id: string }>(
      `INSERT INTO public.compositions (title, owner_id, is_public) VALUES ($1, $2, $3) RETURNING id`,
      [title, ownerId, isPublic]
    );
    await db.query(
      `INSERT INTO public.song_translations (composition_id, language, title, lyrics) VALUES ($1, 'nl', $2, 'Zing')`,
      [rows[0].id, `${title} NL`]
    );
    return rows[0].id;
  };
  seeded.set(this, { publicSong: await add('BDD Lang Public', true), privateSong: await add('BDD Lang Private', false), ownerId });
});
const SELECT_TRANSLATIONS = 'SELECT language FROM public.song_translations WHERE composition_id = $1';
Then('a guest reads the Dutch translation of the public song', async function (this: object) {
  const rows = await queryAsAnon(SELECT_TRANSLATIONS, [seeded.get(this)!.publicSong]);
  assert.deepEqual(rows, [{ language: 'nl' }]);
});
Then('a guest reads no translation of the private song', async function (this: object) {
  assert.deepEqual(await queryAsAnon(SELECT_TRANSLATIONS, [seeded.get(this)!.privateSong]), []);
});
Then('the owner reads the translation of the private song', async function (this: object) {
  const s = seeded.get(this)!;
  assert.deepEqual(await queryAsUser(s.ownerId, SELECT_TRANSLATIONS, [s.privateSong]), [{ language: 'nl' }]);
});

Then(
  'the select of the song page runs against the local API without error and returns the translations as a list',
  async function () {
    // Reads whatever the local database holds (never writes). PostgREST plans the whole embed even with no rows.
    const { url, key } = localApi();
    const { data, error } = await createClient(url, key, { auth: { persistSession: false } })
      .from('compositions')
      .select(SONG_SELECT)
      .limit(5);
    assert.equal(error, null, `PostgREST rejected the song select: ${error?.message}`);
    assert.ok(Array.isArray(data));
    for (const song of data as unknown as { song_translations?: unknown }[]) assert.ok(Array.isArray(song.song_translations));
  }
);

// ── @seed: the data migration ─────────────────────────────────────────────────

const MIGRATION = 'supabase/migrations/20261112140000_translation_versions_to_translations.sql';

interface Fixture {
  songId: string;
  originals: string[];
  translationId?: string;
  recordingId?: string;
  playlistItemId?: string;
  ownerId: string;
}
const fixtures = new WeakMap<object, Fixture>();
const fx = (w: object) => fixtures.get(w)!;

async function newSong(): Promise<Fixture> {
  const db = await seedDb();
  const ownerId = await profileIdByEmail(SEEDED_EMAILS.member);
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.compositions (title, owner_id, is_public) VALUES ('BDD Translation Move', $1, true) RETURNING id`,
    [ownerId]
  );
  return { songId: rows[0].id, originals: [], ownerId };
}
interface VersionExtras {
  key?: string | null;
  capo?: number;
  tuning?: string;
  /** Other song_versions columns by name (melody_notation, song_note, beats, youtube_url, ..., vote_count, contributor_id). */
  columns?: Record<string, string | number | null>;
}
async function addVersion(
  songId: string,
  kind: string,
  name: string,
  lyrics: string,
  createdAt: string,
  extras: VersionExtras = {}
): Promise<string> {
  const db = await seedDb();
  const columns = Object.entries(extras.columns ?? {});
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.song_versions (composition_id, version_name, version_kind, content_chordpro, created_at, key, capo, tuning${columns.map(([c]) => `, ${c}`).join('')})
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8${columns.map((_c, i) => `, $${i + 9}`).join('')}) RETURNING id`,
    [songId, name, kind, lyrics, createdAt, extras.key ?? null, extras.capo ?? 0, extras.tuning ?? 'Standard', ...columns.map(([, v]) => v)]
  );
  return rows[0].id;
}
async function addOriginal(f: Fixture, createdAt = '2026-01-01T00:00:00Z', extras: VersionExtras = {}) {
  f.originals.push(await addVersion(f.songId, 'original', 'Standard', '[C]Mother earth', createdAt, extras));
}
async function addTranslation(f: Fixture, name: string, lyrics = 'Mother earth, I hear you', extras: VersionExtras = {}) {
  f.translationId = await addVersion(f.songId, 'translation', name, lyrics, '2026-01-02T00:00:00Z', extras);
}
/** A take on `versionId` with an explicit position and age (days old: older = lower number of the day). */
async function addTake(f: Fixture, versionId: string, name: string, position: number, createdAt: string) {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>(
    `INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path, position, created_at)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
    [f.ownerId, versionId, name, `${f.ownerId}/${versionId}/${name}.webm`, position, createdAt]
  );
  return rows[0].id;
}
const takesOf = async (versionId: string) =>
  (await (await seedDb()).query<{ recording_name: string; position: number }>(
    'SELECT recording_name, position FROM public.user_recordings WHERE song_version_id = $1 ORDER BY position, created_at DESC, id',
    [versionId]
  )).rows;
async function addUsage(f: Fixture) {
  const db = await seedDb();
  const rec = await db.query<{ id: string }>(
    `INSERT INTO public.user_recordings (user_id, song_version_id, recording_name, storage_path)
     VALUES ($1, $2, 'BDD take', $3) RETURNING id`,
    [f.ownerId, f.translationId, `${f.ownerId}/bdd-${f.translationId}.webm`]
  );
  const list = await db.query<{ id: string }>(
    `INSERT INTO public.playlists (owner_id, title) VALUES ($1, 'BDD list') RETURNING id`,
    [f.ownerId]
  );
  const item = await db.query<{ id: string }>(
    `INSERT INTO public.playlist_items (playlist_id, song_version_id, order_index) VALUES ($1, $2, 0) RETURNING id`,
    [list.rows[0].id, f.translationId]
  );
  f.recordingId = rec.rows[0].id;
  f.playlistItemId = item.rows[0].id;
}
const translationsOf = async (songId: string) =>
  (await (await seedDb()).query<{ language: string; title: string | null; lyrics: string }>(
    'SELECT language, title, lyrics FROM public.song_translations WHERE composition_id = $1 ORDER BY language',
    [songId]
  )).rows;
const versionExists = async (id: string) =>
  ((await (await seedDb()).query('SELECT 1 FROM public.song_versions WHERE id = $1', [id])).rowCount ?? 0) > 0;

Given(
  'a song with an original version and a translation version named {string} with a recording and a playlist item',
  async function (this: object, name: string) {
    const f = await newSong();
    await addOriginal(f);
    await addTranslation(f, name);
    await addUsage(f);
    fixtures.set(this, f);
  }
);
Given('a song with an original version and a translation version named {string}', async function (this: object, name: string) {
  const f = await newSong();
  await addOriginal(f);
  await addTranslation(f, name);
  fixtures.set(this, f);
});
Given('a song with only a translation version named {string}', async function (this: object, name: string) {
  const f = await newSong();
  await addTranslation(f, name);
  fixtures.set(this, f);
});
Given(
  'a song with an original version, an {string} translation and a translation version named {string} with other lyrics',
  async function (this: object, language: string, name: string) {
    const f = await newSong();
    await addOriginal(f);
    await (await seedDb()).query(
      `INSERT INTO public.song_translations (composition_id, language, lyrics) VALUES ($1, $2, 'Stored lyrics')`,
      [f.songId, language]
    );
    await addTranslation(f, name, 'Different lyrics');
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version, an {string} translation and a translation version named {string} with the same lyrics',
  async function (this: object, language: string, name: string) {
    const f = await newSong();
    await addOriginal(f);
    await (await seedDb()).query(
      `INSERT INTO public.song_translations (composition_id, language, lyrics) VALUES ($1, $2, 'Same lyrics')`,
      [f.songId, language]
    );
    await addTranslation(f, name, 'Same lyrics  ');
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version and a translation version named {string} printed as {string} in a songbook',
  async function (this: object, name: string, printedTitle: string) {
    const f = await newSong();
    await addOriginal(f);
    await addTranslation(f, name);
    const db = await seedDb();
    await db.query(`INSERT INTO public.songbooks (id, title) VALUES ('bdd-lang-book', 'BDD Book')`);
    await db.query(
      `INSERT INTO public.song_version_sources (song_version_id, songbook_id, original_title, page, is_primary)
       VALUES ($1, 'bdd-lang-book', $2, '38', true)`,
      [f.translationId, printedTitle]
    );
    fixtures.set(this, f);
  }
);
Given(
  'a song with two original versions and a translation version named {string} with a recording',
  async function (this: object, name: string) {
    const f = await newSong();
    await addOriginal(f, '2026-01-05T00:00:00Z');
    await addOriginal(f, '2026-01-01T00:00:00Z'); // older: the first original
    await addTranslation(f, name);
    await addUsage(f);
    fixtures.set(this, f);
  }
);

Given(
  'a song with an original version, a variant and a translation version named {string}',
  async function (this: object, name: string) {
    const f = await newSong();
    await addOriginal(f);
    await addVersion(f.songId, 'variant', 'Live', '[C]Mother earth, live', '2026-01-01T12:00:00Z');
    await addTranslation(f, name);
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version in key {string} and a translation version named {string} with chords in key {string}',
  async function (this: object, originalKey: string, name: string, translationKey: string) {
    const f = await newSong();
    await addOriginal(f, undefined, { key: originalKey });
    await addTranslation(f, name, '[C]Mother earth, I hear you', { key: translationKey });
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version in key {string} and a translation version named {string} with chords and the same key, capo and tuning',
  async function (this: object, originalKey: string, name: string) {
    const f = await newSong();
    await addOriginal(f, undefined, { key: originalKey, capo: 2, tuning: 'DADGAD' });
    await addTranslation(f, name, '[C]Mother earth, I hear you', { key: originalKey, capo: 2, tuning: 'DADGAD' });
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version in key {string} and a translation version named {string} with chords and capo {int}',
  async function (this: object, originalKey: string, name: string, capo: number) {
    const f = await newSong();
    await addOriginal(f, undefined, { key: originalKey });
    await addTranslation(f, name, '[C]Mother earth, I hear you', { key: originalKey, capo });
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version in key {string} and a translation version named {string} without chords in key {string}',
  async function (this: object, originalKey: string, name: string, translationKey: string) {
    const f = await newSong();
    await addOriginal(f, undefined, { key: originalKey });
    await addTranslation(f, name, 'Mother earth, I hear you', { key: translationKey });
    fixtures.set(this, f);
  }
);
Given('a song with an original version and a translation version named {string} with blank lyrics', async function (this: object, name: string) {
  const f = await newSong();
  await addOriginal(f);
  await addTranslation(f, name, '   ');
  fixtures.set(this, f);
});
Given(
  'a song whose original version has two takes and whose translation version named {string} has two takes',
  async function (this: object, name: string) {
    const f = await newSong();
    await addOriginal(f);
    await addTranslation(f, name);
    await addTake(f, f.originals[0], 'original one', 0, '2026-02-01T00:00:00Z');
    await addTake(f, f.originals[0], 'original two', 1, '2026-02-02T00:00:00Z');
    // positions 0 and 0 on the translation: the newer take sorts first (position, then newest first)
    await addTake(f, f.translationId!, 'translation older', 0, '2026-03-01T00:00:00Z');
    await addTake(f, f.translationId!, 'translation newer', 0, '2026-03-02T00:00:00Z');
    fixtures.set(this, f);
  }
);

const OWN_CONTENT: Record<string, string | number> = {
  melody_notation: 'X:1 K:C abc',
  song_note: 'Sung slowly',
  beats: '4/4',
  youtube_url: 'https://www.youtube.com/watch?v=abc',
  spotify_url: 'https://open.spotify.com/track/abc',
  soundcloud_url: 'https://soundcloud.com/a/b',
  vote_count: 3,
};
Given(
  'a song with an original version and a translation version named {string} with its own {string}',
  async function (this: object, name: string, field: string) {
    const f = await newSong();
    await addOriginal(f);
    await addTranslation(f, name, undefined, { columns: { [field]: OWN_CONTENT[field] } });
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version and a translation version named {string} with the same melody, note, beats and links as the original',
  async function (this: object, name: string) {
    const f = await newSong();
    const columns = { ...OWN_CONTENT, vote_count: 0 };
    await addOriginal(f, undefined, { columns });
    // Whitespace around a value does not make it different.
    await addTranslation(f, name, undefined, {
      columns: Object.fromEntries(Object.entries(columns).map(([k, v]) => [k, typeof v === 'string' ? `${v} ` : v])),
    });
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version and a translation version named {string} contributed by a member',
  async function (this: object, name: string) {
    const f = await newSong();
    await addOriginal(f);
    await addTranslation(f, name, undefined, { columns: { contributor_id: f.ownerId } });
    fixtures.set(this, f);
  }
);
Given(
  'a song with an original version in key {string} and a translation version named {string} without chords in key {string} used in a playlist transposed by {int}',
  async function (this: object, originalKey: string, name: string, translationKey: string, transposition: number) {
    const f = await newSong();
    await addOriginal(f, undefined, { key: originalKey });
    await addTranslation(f, name, 'Mother earth, I hear you', { key: translationKey });
    await addUsage(f);
    await (await seedDb()).query('UPDATE public.playlist_items SET transposition_override = $2 WHERE id = $1', [f.playlistItemId, transposition]);
    fixtures.set(this, f);
  }
);

const notices = new WeakMap<object, string[]>();

When('the translation migration runs', async function (this: object) {
  const db = await seedDb();
  const log = notices.get(this) ?? [];
  const onNotice = (n: { message: string }) => log.push(n.message);
  db.on('notice', onNotice);
  try {
    // The migration is replayed as it was written (old migrations stay untouched); the playlist tables carry
    // their renamed names since the setlist -> playlist migration (#573), so the table name is mapped.
    await db.query(readFileSync(MIGRATION, 'utf8').replaceAll('setlist_items', 'playlist_items'));
  } finally {
    db.off('notice', onNotice);
  }
  notices.set(this, log);
});

Then('the song has an {string} translation with the lyrics of that version', async function (this: object, language: string) {
  assert.deepEqual(
    (await translationsOf(fx(this).songId)).map((r) => [r.language, r.lyrics]),
    [[language, 'Mother earth, I hear you']]
  );
});
Then('the song has a {string} translation', async function (this: object, language: string) {
  assert.deepEqual((await translationsOf(fx(this).songId)).map((r) => r.language), [language]);
});
Then('the song has exactly one {string} translation', async function (this: object, language: string) {
  assert.deepEqual((await translationsOf(fx(this).songId)).map((r) => r.language), [language]);
});
Then('the song has no translation', async function (this: object) {
  assert.deepEqual(await translationsOf(fx(this).songId), []);
});
Then('the {string} translation has the title {string}', async function (this: object, language: string, title: string) {
  const rows = await translationsOf(fx(this).songId);
  assert.equal(rows.find((r) => r.language === language)?.title, title);
});
Then('the {string} translation still has its own lyrics', async function (this: object, language: string) {
  const rows = await translationsOf(fx(this).songId);
  assert.equal(rows.find((r) => r.language === language)?.lyrics, 'Stored lyrics');
});
Then('the recording and the playlist item are on the original version', async function (this: object) {
  const f = fx(this);
  const db = await seedDb();
  const rec = await db.query('SELECT song_version_id FROM public.user_recordings WHERE id = $1', [f.recordingId]);
  const item = await db.query('SELECT song_version_id FROM public.playlist_items WHERE id = $1', [f.playlistItemId]);
  assert.equal(rec.rows[0].song_version_id, f.originals[0]);
  assert.equal(item.rows[0].song_version_id, f.originals[0]);
});
Then('the recording is on the first original version', async function (this: object) {
  const f = fx(this);
  const rec = await (await seedDb()).query('SELECT song_version_id FROM public.user_recordings WHERE id = $1', [f.recordingId]);
  assert.equal(rec.rows[0].song_version_id, f.originals[1], 'the oldest original is the first one');
});
Then('the translation version is gone', async function (this: object) {
  assert.equal(await versionExists(fx(this).translationId!), false);
});
Then('the translation version is still there', async function (this: object) {
  assert.equal(await versionExists(fx(this).translationId!), true);
});
Then('the version switch of the song lists {string} and {string} and no translation', async function (this: object, a: string, b: string) {
  const f = fx(this);
  const { rows } = await (await seedDb()).query<{ id: string; version_name: string; version_kind: VersionLike['version_kind'] }>(
    'SELECT id, version_name, version_kind FROM public.song_versions WHERE composition_id = $1 ORDER BY created_at, id',
    [f.songId]
  );
  // The labels of the real version switch (#509), as the song page builds them after loading the song.
  const options = versionOptions(rows.map((v) => ({ ...v, song_version_sources: [] })), t, 'en');
  assert.deepEqual(options?.map((o) => o.label), [a, b]);
  assert.ok(rows.every((v) => v.version_kind !== 'translation'), 'no translation version is left');
});
Then('the original version has the takes {string}, {string}, {string} and {string} in that order', async function (this: object, a: string, b: string, c: string, d: string) {
  const takes = await takesOf(fx(this).originals[0]);
  assert.deepEqual(takes.map((r) => r.recording_name), [a, b, c, d]);
  assert.deepEqual(takes.map((r) => r.position), [0, 1, 2, 3], 'positions do not collide');
});
Then('the migration reported the source of the translation version: songbook {string}, page {string}', function (this: object, book: string, page: string) {
  const log = notices.get(this) ?? [];
  assert.ok(
    log.some((m) => m.includes('had source') && m.includes(`songbook ${book}`) && m.includes(`page ${page}`)),
    `no source notice in: ${log.join(' | ')}`
  );
});
Then('the migration explained why the translation version stayed: {string}', function (this: object, reason: string) {
  const log = notices.get(this) ?? [];
  assert.ok(log.some((m) => m.includes('left in place') && m.includes(reason)), `no "${reason}" notice in: ${log.join(' | ')}`);
});
Then('the migration reported the contributor of the translation version', function (this: object) {
  const log = notices.get(this) ?? [];
  const f = fx(this);
  assert.ok(
    log.some((m) => m.includes('contributed by') && m.includes(f.ownerId)),
    `no contributor notice in: ${log.join(' | ')}`
  );
});
