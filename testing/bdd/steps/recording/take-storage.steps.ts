// Story 7.1.14 (#753) @seed: the database ties the audio file of a recording to its owner's folder.
// Every statement runs as the signed-in member, so the row policies apply as they do for the app.
import { Given, When, Then } from '@cucumber/cucumber';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { profileIdByEmail, seedDb } from '../../support/db';

interface Attempt { id: string; path: string; returned?: { storage_path: string }[]; error: { code?: string; constraint?: string } | null }
const attempts = new WeakMap<object, Attempt>();

const ownerId = () => profileIdByEmail('member@sfs.example');
const otherId = () => profileIdByEmail('expert@sfs.example');

/** Runs a statement as the member and keeps its result (`queryAsUser` undoes it); returns what the database raised. */
async function asOwner(sql: string, params: unknown[]): Promise<Attempt['error']> {
  const db = await seedDb();
  const owner = await ownerId();
  await db.query('SAVEPOINT take_storage');
  try {
    await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: owner, role: 'authenticated' })]);
    await db.query('SET LOCAL ROLE authenticated');
    await db.query(sql, params);
    await db.query('RESET ROLE');
    return null;
  } catch (error) {
    await db.query('ROLLBACK TO SAVEPOINT take_storage');
    return error as Attempt['error'];
  }
}

async function register(world: object, path: string) {
  const db = await seedDb();
  const { rows } = await db.query<{ id: string }>('SELECT id FROM public.song_versions ORDER BY id LIMIT 1');
  const id = randomUUID();
  const error = await asOwner(
    `INSERT INTO public.user_recordings (id, user_id, song_version_id, recording_name, storage_path)
     VALUES ($1, $2, $3, 'Take', $4)`,
    [id, await ownerId(), rows[0].id, path],
  );
  attempts.set(world, { id, path, error });
}

Given('a member registers a recording with a file in their own folder', async function (this: object) {
  await register(this, `${await ownerId()}/bdd/${randomUUID()}.webm`);
  assert.equal(attempts.get(this)!.error, null);
});

When("a member registers a recording with a file in another member's folder", async function (this: object) {
  await register(this, `${await otherId()}/bdd/${randomUUID()}.webm`);
});

When('a member registers a recording with a file outside any folder', async function (this: object) {
  await register(this, `${randomUUID()}.webm`);
});

When('a member registers a recording with a file that leaves their own folder through ".."', async function (this: object) {
  await register(this, `${await ownerId()}/../${await otherId()}/${randomUUID()}.webm`);
});

// A browser reads each of these as ".." when it builds the address of the file.
const HIDDEN_DOTS: Record<string, string> = { 'as "%2e%2e"': '%2e%2e/', 'behind a backslash': '..\\', 'with a tab': '.\t./' };

When(/^a member registers a recording with a file that hides "\.\." (.+)$/, async function (this: object, how: string) {
  assert.ok(HIDDEN_DOTS[how], `unknown way: ${how}`);
  await register(this, `${await ownerId()}/${HIDDEN_DOTS[how]}${await otherId()}/${randomUUID()}.webm`);
});

When("the member points that recording at a file in another member's folder", async function (this: object) {
  const attempt = attempts.get(this)!;
  attempt.error = await asOwner('UPDATE public.user_recordings SET storage_path = $2 WHERE id = $1', [
    attempt.id,
    `${await otherId()}/bdd/${randomUUID()}.webm`,
  ]);
});

Then('the recording is stored', async function (this: object) {
  const db = await seedDb();
  const { rowCount } = await db.query('SELECT 1 FROM public.user_recordings WHERE id = $1', [attempts.get(this)!.id]);
  assert.equal(rowCount, 1);
});

Then('the database refuses the file location', function (this: object) {
  const { error } = attempts.get(this)!;
  assert.equal(error?.code, '23514', 'expected a check violation');
  assert.equal(error?.constraint, 'user_recordings_path_in_owner_folder');
});

/** The delete of `deleteUserRecording`, with the row policies and column grants of a signed-in member. */
async function deleteAs(world: object, userId: string) {
  const db = await seedDb();
  const attempt = attempts.get(world)!;
  await db.query(`SELECT set_config('request.jwt.claims', $1, true)`, [JSON.stringify({ sub: userId, role: 'authenticated' })]);
  await db.query('SET LOCAL ROLE authenticated');
  const { rows } = await db.query<{ storage_path: string }>(
    'DELETE FROM public.user_recordings WHERE id = $1 RETURNING storage_path',
    [attempt.id],
  );
  await db.query('RESET ROLE');
  attempt.returned = rows;
}

async function stillThere(world: object) {
  const db = await seedDb();
  return (await db.query('SELECT 1 FROM public.user_recordings WHERE id = $1', [attempts.get(world)!.id])).rowCount === 1;
}

When('another member deletes that recording', async function (this: object) {
  await deleteAs(this, await otherId());
});

When('the owner deletes that recording', async function (this: object) {
  await deleteAs(this, await ownerId());
});

Then('no file location comes back and the recording is still there', async function (this: object) {
  assert.deepEqual(attempts.get(this)!.returned, []);
  assert.equal(await stillThere(this), true);
});

Then('the file location of that recording comes back and the recording is gone', async function (this: object) {
  const { path, returned } = attempts.get(this)!;
  assert.deepEqual(returned, [{ storage_path: path }]);
  assert.equal(await stillThere(this), false);
});
