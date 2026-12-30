// Chore 10.1.16 (#799) — testing/bdd/features/songs/song.feature
// @seed: content shapes, keys, capos, tunings and versions of the seeded songs.
import { Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { hasChords, parseChordPro } from '@/lib/chordProParsing';
import { parseChordProForDisplay } from '@/lib/chordUtils';
import { stanzas } from '@/lib/songs/stanzas';
import { anchorSong, seededSongs, seededVersions } from '../../support/seededSongs';

const contents = async () => (await seededVersions()).map((v) => v.content_chordpro ?? '');

/** The seeded texts that hold `fragment`; none at all fails. */
async function contentsWith(fragment: string): Promise<string[]> {
  const found = (await contents()).filter((c) => c.includes(fragment));
  assert.ok(found.length > 0, `no seeded content with ${fragment}`);
  return found;
}

Then(
  'the seeded songs include content with comment directives {string} and {string} that are kept, not treated as capo',
  async function (first: string, second: string) {
    for (const directive of [first, second]) {
      const opening = directive.slice(0, -1); // "{c:}" → "{c:"
      const italic = opening === '{ci:';
      for (const content of await contentsWith(opening)) {
        const parsed = parseChordPro(content);
        const ownCapo = /\{capo:\s*([^}]*)\}/i.exec(content)?.[1].trim();
        assert.equal(parsed.capo, ownCapo, `${opening} was read as the capo`);
        assert.ok(parsed.cleanContent.includes(opening), `${opening} is gone from the cleaned content`);

        const shown = parseChordProForDisplay(content)
          .flatMap((section) => section.lines)
          .flatMap((line) => line.items)
          .filter((item) => item.comment !== undefined && !!item.italic === italic);
        assert.ok(shown.length > 0, `${opening} is not shown as a comment`);
      }
    }
  }
);

Then('content with chorus sections delimited by {string} and {string}', async function (start: string, end: string) {
  const found = await contentsWith(start);
  for (const content of found) {
    assert.ok(content.indexOf(end) > content.indexOf(start), `${start} is not closed by ${end}`);
    assert.ok(
      parseChordProForDisplay(content).some((s) => s.type === 'chorus' && s.lines.length > 0),
      'the reader shows no chorus section'
    );
  }
});

Then('content with a {string} directive', async function (directive: string) {
  await contentsWith(directive);
});

Then(
  'content with slash chords such as {string} and sharp chords such as {string} and {string}',
  async function (slash: string, sharp: string, other: string) {
    for (const chord of [slash, sharp, other]) await contentsWith(chord);
  }
);

Then('content with blank-line stanza breaks and more than twenty stanzas', async function () {
  const long = (await contents()).filter((c) => /\n[ \t]*\n/.test(c) && stanzas(c).length > 20);
  assert.ok(long.length > 0, 'no seeded text with more than twenty stanzas');
});

Then('lyrics-only content without any chord', async function () {
  const lyricsOnly = (await contents()).filter((c) => c.trim() !== '' && !hasChords(c));
  assert.ok(lyricsOnly.length > 0, 'no seeded lyrics without chords');
});

Then('an empty content string', async function () {
  assert.ok((await contents()).includes(''), 'no seeded version with an empty text');
});

Then('a composition without any version at all', async function () {
  assert.ok((await seededSongs()).some((s) => s.versions.length === 0), 'every seeded song has a version');
});

Then(
  'seeded songs use keys including {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string}, {string} and no key',
  async function (k1: string, k2: string, k3: string, k4: string, k5: string, k6: string, k7: string, k8: string, k9: string, k10: string, k11: string, k12: string, k13: string, k14: string) {
    const expected = [k1, k2, k3, k4, k5, k6, k7, k8, k9, k10, k11, k12, k13, k14];
    const used = new Set((await seededVersions()).map((v) => v.key));
    assert.deepEqual(expected.filter((k) => !used.has(k)), [], 'keys no seeded version has');
    assert.ok(used.has(null), 'every seeded version has a key');
  }
);

Then(
  'capos range from {int} to {int} and some content carries a {string} directive',
  async function (lowest: number, highest: number, directive: string) {
    const capos = (await seededVersions()).map((v) => v.capo ?? 0);
    assert.ok(capos.length > 0, 'no seeded versions');
    assert.equal(Math.min(...capos), lowest);
    assert.equal(Math.max(...capos), highest);
    const opening = directive.slice(0, -1).toLowerCase(); // "{capo:}" → "{capo:"
    assert.ok(
      (await contents()).some((c) => c.toLowerCase().includes(opening)),
      `no seeded content with ${directive}`
    );
  }
);

Then(
  'tunings include {string}, {string}, {string} and {string}',
  async function (a: string, b: string, c: string, d: string) {
    const used = new Set((await seededVersions()).map((v) => v.tuning));
    assert.deepEqual([a, b, c, d].filter((t) => !used.has(t)), [], 'tunings no seeded version has');
  }
);

Then(
  'some songs have a second version such as {string}, {string} or {string}',
  async function (first: string, second: string, third: string) {
    const songs = await seededSongs();
    const withMore = songs.filter((s) => s.versions.length > 1);
    assert.ok(withMore.length > 1, `expected several songs with a second version, got ${withMore.length}`);
    for (const song of withMore) {
      const extra = song.versions.map((v) => v.name).filter((name) => name !== 'Standard');
      assert.equal(extra.length, song.versions.length - 1, `"${song.title}" has two "Standard" versions`);
      for (const name of extra) {
        assert.ok([first, second, third].includes(name ?? ''), `unexpected version name "${name}"`);
      }
    }
    assert.equal(anchorSong(songs, 'Agüita que Vienes').versions.length, 2);
  }
);
