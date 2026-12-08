// #879 — the Background of testing/bdd/features/songs/song.feature (the admin features share its first step), and
// testing/bdd/features/songs/seeded-background.feature, which checks that it notices a database without the seed.
import { AstBuilder, GherkinClassicTokenMatcher, Parser } from '@cucumber/gherkin';
import { Before, DataTable, Given, Then, When } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ANCHOR_SONGS } from '../../../../scripts/db/random-seeder.mjs';
import { assertLocalDatabase, seedDb } from '../../support/db';
import { checkCategoryParents, checkSeededAccounts, checkSeededSongs } from '../../support/seededBackground';
import { ACCOUNTS } from '../../support/seededSongs';

// @unit scenarios share the Background but run without a database: for them it only describes the setting.
const seeded = new WeakSet<object>();
Before({ tags: '@seed' }, function (this: object) {
  seeded.add(this);
});

async function accountsExist(this: object, table: DataTable): Promise<void> {
  if (!seeded.has(this)) return;
  await checkSeededAccounts(table.hashes().map((row) => ({ email: row.email, role: row['profile role'] })));
}

async function taxonomyExists(this: object, p1: string, p2: string, p3: string, p4: string, p5: string, p6: string, p7: string): Promise<void> {
  if (seeded.has(this)) await checkCategoryParents([p1, p2, p3, p4, p5, p6, p7]);
}

async function songsAreSeeded(this: object, fewest: number): Promise<void> {
  if (seeded.has(this)) await checkSeededSongs(fewest);
}

Given('the seeded test accounts exist', accountsExist);
Given('the category taxonomy exists with parents {string}, {string}, {string}, {string}, {string}, {string} and {string}', taxonomyExists);
Given('the database is seeded with the anchor songs and at least {int} songs in total', songsAreSeeded);

// ---------------------------------------------------------------------------
// seeded-background.feature: changes are made in the scenario's own transaction, which is rolled back.
// ---------------------------------------------------------------------------

async function change(sql: string, params: unknown[]): Promise<void> {
  assertLocalDatabase();
  const { rowCount } = await (await seedDb()).query(sql, params);
  assert.ok(rowCount, 'nothing was changed, so the example proves nothing');
}

Given('a seeded database without the gatekeeper account', async function () {
  await change("UPDATE public.profiles SET email = 'someone@sfs.example' WHERE email = $1", [ACCOUNTS.gatekeeper]);
});

Given('a seeded database where the musician is only a member', async function () {
  await change("UPDATE public.profiles SET role = 'member' WHERE email = $1", [ACCOUNTS.musician]);
});

Given('a seeded database without the category {string}', async function (name: string) {
  await change("UPDATE public.categories SET name = 'Renamed' WHERE name = $1 AND parent_id IS NULL", [name]);
});

Given('a seeded database without the anchor song {string}', async function (title: string) {
  await change('DELETE FROM public.compositions WHERE title = $1', [title]);
});

Given('a seeded database with only {int} songs', async function (count: number) {
  await change(
    `DELETE FROM public.compositions WHERE id IN (
       SELECT id FROM public.compositions ORDER BY (title = ANY($1)) DESC, id OFFSET $2)`,
    [ANCHOR_SONGS.map((song) => song.title), count]
  );
});

/** The values in the Background of song.feature, so these scenarios follow it when it changes. */
function songBackground() {
  let id = 0;
  const parser = new Parser(new AstBuilder(() => String(id++)), new GherkinClassicTokenMatcher());
  const { feature } = parser.parse(readFileSync('testing/bdd/features/songs/song.feature', 'utf8'));
  const steps = feature?.children.find((child) => child.background)?.background?.steps ?? [];
  assert.equal(steps.length, 3, 'the Background of song.feature has other steps now: check them here too');
  const [accounts, taxonomy, songs] = steps;
  const table = accounts.dataTable?.rows.map((row) => row.cells.map((cell) => cell.value)) ?? [];
  const parents = [...taxonomy.text.matchAll(/"([^"]+)"/g)].map(([, name]) => name);
  return { accounts: new DataTable(table), parents: parents as Parameters<typeof taxonomyExists>, fewest: Number(/\d+/.exec(songs.text)) };
}

const failures = new WeakMap<object, string>();

When('the Background of song.feature is checked', async function (this: object) {
  const { accounts, parents, fewest } = songBackground();
  try {
    await accountsExist.call(this, accounts);
    await taxonomyExists.call(this, ...parents);
    await songsAreSeeded.call(this, fewest);
  } catch (error) {
    if (!(error instanceof assert.AssertionError)) throw error;
    failures.set(this, error.message);
  }
});

Then('the Background check fails and names {string}', function (this: object, missing: string) {
  const message = failures.get(this);
  assert.ok(message, 'the Background passed');
  assert.ok(message.includes(missing), `"${message}" does not name ${missing}`);
});

Then('the Background check passes', function (this: object) {
  assert.equal(failures.get(this), undefined);
});
