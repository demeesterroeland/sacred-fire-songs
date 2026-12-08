/**
 * Steps for testing/bdd/features/playlists/playlist-pdf-export.feature (@unit @pdfExport): footer QR code (#303) and
 * reuse of an unchanged PDF (#304). The export runs through the app's own hook and server action, see
 * testing/bdd/support/pdfExportApp.ts. The feature's other scenarios are not tagged and are not run by Cucumber.
 */
import { After, Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import QRCode from 'qrcode';
import { startPdfExportApp, type ItemRow, type PdfExportApp, type PlaylistRow } from '../../support/pdfExportApp';
import { readPdf, type PdfImage, type PdfPage } from '../../support/pdfReader';

const PLAYLIST_ID = '11111111-1111-4111-8111-111111111111';
const USER_A = 'user-a';

interface Export {
  user: string;
  playlistId: string;
  bytes: Buffer;
}

interface State {
  title: string;
  origin: string;
  app?: PdfExportApp;
  /** Independent edits: each one is tried on its own against the first export. */
  changes: Array<() => void>;
  first?: Buffer;
  again: Buffer[];
  pages?: PdfPage[];
  exports: Export[];
}

const states = new WeakMap<object, State>();
const state = (world: object): State => {
  let s = states.get(world);
  if (!s) states.set(world, (s = { title: '', origin: 'https://songbook.example.org', changes: [], again: [], exports: [] }));
  return s;
};

After(function (this: object) {
  states.get(this)?.app?.close();
});

const bytesOf = async (blob: Blob) => Buffer.from(await blob.arrayBuffer());

const item = (playlistId: string, order: number, name: string, content = `[Am]${name} sings`): ItemRow => ({
  id: `${playlistId}-${name}`,
  playlist_id: playlistId,
  order_index: order,
  song_versions: { id: `version-${name}`, key: 'Am', content_chordpro: content, compositions: { id: `song-${name}`, title: name } },
});

const playlist = (id: string, title: string, owner: string, isPublic = false): PlaylistRow => ({
  id,
  title,
  description: 'Full moon',
  owner_id: owner,
  is_public: isPublic,
});

/** The scenario's browser, with the Background's playlist (two songs) in the database and its owner signed in. */
function app(world: object): PdfExportApp {
  const s = state(world);
  if (!s.app) {
    s.app = startPdfExportApp(s.origin);
    s.app.tables.playlists.push(playlist(PLAYLIST_ID, s.title, USER_A));
    s.app.tables.playlist_items.push(item(PLAYLIST_ID, 0, 'Agua'), item(PLAYLIST_ID, 1, 'Fuego'));
    s.app.signIn(USER_A);
  }
  return s.app;
}

Given('I have a playlist titled {string}', function (this: object, title: string) {
  state(this).title = title;
});

// ─── Reuse of the previous PDF (Story 4.2.4, #304) ───────────────────────────

Given('I exported the playlist to PDF', async function (this: object) {
  state(this).first = await bytesOf(await app(this).exportPlaylist(PLAYLIST_ID));
  assert.equal(app(this).cachedPdfs(), 1, 'the first export is kept on the device');
});

Given('nothing in the playlist has changed', function () {
  // Nothing to do: the next export reads the same rows from the database again.
});

const items = (world: object) => app(world).tables.playlist_items;

When('the song order is changed', function (this: object) {
  state(this).changes = [
    () => {
      const [one, two] = items(this);
      [one.order_index, two.order_index] = [two.order_index, one.order_index];
    },
  ];
});

When('a song is added', function (this: object) {
  state(this).changes = [() => items(this).push(item(PLAYLIST_ID, 2, 'Tierra'))];
});

When('a song is removed', function (this: object) {
  state(this).changes = [() => items(this).pop()];
});

When("a song's content or key is edited", function (this: object) {
  state(this).changes = [
    () => (items(this)[0].song_versions!.content_chordpro += '\n[G]one more line'),
    () => (items(this)[0].song_versions!.key = 'Bm'),
  ];
});

When('the playlist title or description changes', function (this: object) {
  const row = () => app(this).tables.playlists[0];
  state(this).changes = [() => (row().title = 'New Moon Circle'), () => (row().description = 'Half moon')];
});

When('the interface language is switched', function (this: object) {
  state(this).changes = [() => app(this).switchLanguage('nl')];
});

When('I export the playlist to PDF again', async function (this: object) {
  const s = state(this);
  const browser = app(this);
  if (s.changes.length === 0) {
    s.again = [await bytesOf(await browser.exportPlaylist(PLAYLIST_ID))];
    return;
  }
  const restoreStorage = browser.snapshotStorage();
  const rows = structuredClone(browser.tables);
  for (const change of s.changes) {
    // Each edit on its own, so one that goes unnoticed cannot hide behind another.
    restoreStorage();
    browser.tables.playlists.splice(0, Infinity, ...structuredClone(rows.playlists));
    browser.tables.playlist_items.splice(0, Infinity, ...structuredClone(rows.playlist_items));
    change();
    s.again.push(await bytesOf(await browser.exportPlaylist(PLAYLIST_ID)));
  }
});

// Every generated PDF has its own file id and creation date, so equal bytes mean the same generation.
Then('the previously generated PDF is downloaded without regenerating it', function (this: object) {
  const { first, again } = state(this);
  assert.equal(again.length, 1);
  assert.ok(again[0].equals(first!), 'the second download is the file of the first export');
});

Then('a new PDF is generated', function (this: object) {
  const { first, again, changes } = state(this);
  assert.ok(changes.length > 0);
  assert.equal(again.length, changes.length);
  again.forEach((bytes, i) => assert.ok(!bytes.equals(first!), `edit ${i + 1} of ${changes.length} still downloads the old PDF`));
});

// ─── Cached PDFs stay private (Story 4.2.4, #304) ────────────────────────────

const USER_B = 'user-b';
const OWN_A = PLAYLIST_ID;
const OWN_B = '22222222-2222-4222-8222-222222222222';
const SHARED = '33333333-3333-4333-8333-333333333333';
const VISITS: Array<[string, string]> = [
  [USER_A, OWN_A],
  [USER_A, SHARED],
  [USER_B, OWN_B],
  [USER_B, SHARED],
];

async function exportAs(world: object, user: string, playlistId: string): Promise<Export> {
  app(world).signIn(user);
  return { user, playlistId, bytes: await bytesOf(await app(world).exportPlaylist(playlistId)) };
}

Given('two users export playlists on the same device', async function (this: object) {
  const browser = app(this);
  browser.tables.playlists.push(playlist(OWN_B, 'Private circle of B', USER_B), playlist(SHARED, 'Shared circle', USER_A, true));
  browser.tables.playlist_items.push(item(OWN_B, 0, 'Aire'), item(SHARED, 0, 'Tierra'));
  for (const [user, playlistId] of VISITS) state(this).exports.push(await exportAs(this, user, playlistId));
});

Then('each user only ever receives their own cached PDF', async function (this: object) {
  const { exports } = state(this);
  for (const own of exports) {
    const later = await exportAs(this, own.user, own.playlistId);
    assert.ok(later.bytes.equals(own.bytes), `${own.user} gets their own cached PDF of ${own.playlistId} again`);
    for (const other of exports.filter((e) => e.user !== own.user)) {
      assert.ok(!later.bytes.equals(other.bytes), `${own.user} never gets a PDF made for ${other.user}`);
    }
  }
});

Then('signing out clears every cached PDF', async function (this: object) {
  for (const how of ['menu', 'elsewhere'] as const) {
    for (const [user, playlistId] of VISITS) await exportAs(this, user, playlistId);
    assert.equal(app(this).cachedPdfs(), VISITS.length, 'both users have PDFs on the device before signing out');
    await app(this).signOut(how);
    assert.equal(app(this).cachedPdfs(), 0, `PDFs left on the device after signing out (${how})`);
  }
});

// ─── Footer: site URL and QR code (Story 4.2.3, #303) ────────────────────────

/** The footer band: everything below the bottom margin of the page body. */
const FOOTER_TOP = 45;
const LINKED = ['Agua', 'Fuego'];
const UNLINKED = 'Humo';

Given('the playlist is exported from {string}', function (this: object, origin: string) {
  state(this).origin = origin;
});

Given('the playlist contains songs with song page URLs', function (this: object) {
  const rows = items(this);
  const long = Array.from({ length: 100 }, (_, i) => `[Am]Agua line ${i + 1}`).join('\n');
  // A song that runs over several pages, one with a single page and one the export has no song page for.
  rows.splice(0, Infinity, item(PLAYLIST_ID, 0, 'Agua', long), item(PLAYLIST_ID, 1, 'Fuego'), item(PLAYLIST_ID, 2, UNLINKED));
  rows[2].song_versions!.compositions = null;
});

When('I export the playlist to PDF', async function (this: object) {
  state(this).pages = await readPdf(await app(this).exportPlaylist(PLAYLIST_ID));
});

/** The song printed on a page, by its lyrics. */
function songOn(page: PdfPage): string {
  // Lyrics are printed word by word, each word with its trailing space.
  const body = page.texts.filter((t) => t.y > FOOTER_TOP).map((t) => t.text).join('');
  const found = [...LINKED, UNLINKED].filter((name) => body.includes(`${name} line`) || body.includes(`${name} sings`));
  assert.equal(found.length, 1, `one song per page, found ${found.join(', ') || 'none'}`);
  return found[0];
}

const songUrl = (world: object, name: string) => `${state(world).origin}/songs/song-${name}`;

/** Whether the printed image is a QR code of `url`: its modules are compared with the code of that text. */
function isQrOf({ pixels: { width, height, rgb } }: PdfImage, url: string): boolean {
  const dark = (x: number, y: number) => rgb[(y * width + x) * 3] < 128;
  let [left, top, right] = [width, height, 0];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!dark(x, y)) continue;
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x + 1);
    }
  }
  return (['L', 'M', 'Q', 'H'] as const).some((errorCorrectionLevel) => {
    const { modules } = QRCode.create(url, { errorCorrectionLevel });
    const step = (right - left) / modules.size;
    for (let row = 0; row < modules.size; row++) {
      for (let col = 0; col < modules.size; col++) {
        const printed = dark(Math.floor(left + (col + 0.5) * step), Math.floor(top + (row + 0.5) * step));
        if (printed !== Boolean(modules.get(row, col))) return false;
      }
    }
    return true;
  });
}

const close = (actual: number, expected: number) => Math.abs(actual - expected) < 0.1;

Then('the bottom-left footer shows only {string}', function (this: object, host: string) {
  for (const [i, page] of state(this).pages!.entries()) {
    const bottomLeft = page.texts.filter((t) => t.y <= FOOTER_TOP && t.x < page.width / 3).map((t) => t.text);
    assert.deepEqual(bottomLeft, [host], `bottom left of page ${i + 1}`);
  }
});

Then(
  'each page shows a {int} cm × {int} cm QR code linking to the song on that page',
  function (this: object, widthCm: number, heightCm: number) {
    const pt = (cm: number) => (cm * 72) / 2.54;
    const linked = state(this).pages!.filter((page) => songOn(page) !== UNLINKED);
    assert.deepEqual([...new Set(linked.map(songOn))], LINKED);
    for (const page of linked) {
      const url = songUrl(this, songOn(page));
      assert.equal(page.images.length, 1, `one QR code on a page of ${songOn(page)}`);
      const [qr] = page.images;
      assert.ok(close(qr.width, pt(widthCm)) && close(qr.height, pt(heightCm)), `QR code is ${qr.width} × ${qr.height} pt`);
      assert.ok(qr.x < page.width / 3 && qr.y + qr.height <= FOOTER_TOP, 'QR code sits bottom left');
      assert.ok(isQrOf(qr, url), `the QR code opens ${url}`);
      assert.deepEqual(page.links.map((l) => l.url), [url], 'the code can be clicked too');
      assert.ok(close(page.links[0].x, qr.x) && close(page.links[0].y, qr.y) && close(page.links[0].width, qr.width));
    }
  }
);

Then("continuation pages of a song reuse that song's QR code", function (this: object) {
  const pages = state(this).pages!;
  const long = pages.filter((page) => songOn(page) === 'Agua');
  assert.ok(long.length > 1, 'the long song has continuation pages');
  assert.equal(new Set(long.flatMap((page) => page.images.map((image) => image.name))).size, 1);
  assert.ok(long.every((page) => page.images.length === 1));
  assert.equal(new Set(pages.flatMap((page) => page.images.map((image) => image.name))).size, LINKED.length, 'one image per song');
});

Then('pages without a song URL show no QR code', function (this: object) {
  const unlinked = state(this).pages!.filter((page) => songOn(page) === UNLINKED);
  assert.ok(unlinked.length > 0);
  for (const page of unlinked) {
    assert.deepEqual(page.images, []);
    assert.deepEqual(page.links, []);
  }
});
